package com.oasys.security.openai.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.github.pemistahl.lingua.api.Language;
import com.github.pemistahl.lingua.api.LanguageDetector;
import com.github.pemistahl.lingua.api.LanguageDetectorBuilder;
import com.oasys.security.kb.service.KBService;
import com.oasys.security.manageQuestion.entity.QuestionManagement;
import com.oasys.security.manageQuestion.service.QuestionManagementService;
import com.oasys.security.openai.model.FAQ;
import com.oasys.security.kb.entity.KB;
import com.oasys.security.user.UserService;
import jakarta.annotation.PostConstruct;
import jakarta.transaction.Transactional;
import jdk.jshell.execution.Util;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Lazy;
import org.springframework.core.io.Resource;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.security.Principal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FAQService {


    @Autowired
    @Lazy
    private KBService kbService;

    @Autowired
    private QuestionManagementService questionManagementService;

    private final ObjectMapper objectMapper;
    private final OpenAIService openAIService;
    private final InternalSearchService internalSearchService;
    private final EmbeddingService embeddingService;
    private List<KB> faqList = new ArrayList<>();

    @PostConstruct
    private void init() throws JsonProcessingException {
        faqList.addAll(loadFAQsFromKB());
//        generateEmbeddingsJson();


    }

    @Transactional
    public String getRefinedAnswerFromFAQ(String prompt) throws JsonProcessingException {
        prompt = prompt.toLowerCase();

        LanguageDetector detector = LanguageDetectorBuilder.fromLanguages(Language.ENGLISH, Language.MALAY).build();
        Language detectedLanguageForEnglishOrMalay = detector.detectLanguageOf(prompt);

        List<float[]> faqEmbeddings = new ArrayList<>();
        List<Integer> validIndices = new ArrayList<>();
        for (int i = 0; i < faqList.size(); i++) {
            KB faq = faqList.get(i);
            List<Float> embedding = "MALAY".equals(detectedLanguageForEnglishOrMalay.name())
                    ? faq.getEmbedding_malay() : faq.getEmbedding_en();
            if (embedding == null || embedding.isEmpty()) continue;
            float[] embeddingArray = new float[embedding.size()];
            for (int j = 0; j < embedding.size(); j++) {
                embeddingArray[j] = embedding.get(j);
            }
            faqEmbeddings.add(embeddingArray);
            validIndices.add(i);
        }

        List<Integer> mostSimilarIndices = new ArrayList<>();
        if (!faqList.isEmpty() && embeddingService.isAvailable() && !faqEmbeddings.isEmpty()) {
            float[] embeddingForPrompt = openAIService.getEmbeddings(prompt);
            List<Integer> similarInFiltered = internalSearchService.findMostSimilarEmbeddings(embeddingForPrompt, faqEmbeddings, 5);
            for (int idx : similarInFiltered) {
                mostSimilarIndices.add(validIndices.get(idx));
            }
        } else if (!faqList.isEmpty()) {
            for (int i = 0; i < Math.min(5, faqList.size()); i++) {
                mostSimilarIndices.add(i);
            }
        }

        List<KB> topFAQs = new ArrayList<>();
        for (int index : mostSimilarIndices) {
            topFAQs.add(faqList.get(index));
        }

        StringBuilder faqContent = new StringBuilder("Here are some FAQs related to your question:\n");
        for (KB faq : topFAQs) {

//            faqContent.append("Module: ").append(faq.getModule()).append("\n");
//            faqContent.append("Category: ").append(faq.getCategory()).append("\n");
//            faqContent.append("Intent Tag: ").append(faq.getIntentTag()).append("\n");

            if (detectedLanguageForEnglishOrMalay.name().equals("MALAY")) {
                faqContent.append("Q: ").append(faq.getQuestionMy()).append("\n");
                faqContent.append("A: ").append(faq.getAnswerMy()).append("\n\n");
            } else {
                faqContent.append("Q: ").append(faq.getQuestionEn()).append("\n");
                faqContent.append("A: ").append(faq.getAnswerEn()).append("\n\n");
            }

            if (faq.getAltPhrases() != null) {
                faqContent.append("Alternative Phrases: ").append(faq.getAltPhrases()).append("\n");
            }

            if (faq.getVideoUrl() != null) {
                faqContent.append("Video URL: ").append(faq.getVideoUrl()).append("\n");
            }
            faqContent.append("Version: ").append(faq.getVersion()).append("\n");
            faqContent.append("Last Updated: ").append(faq.getLastUpdated()).append("\n\n");
        }

        String engineeredPrompt = """
                 You are an intelligent assistant designed to answer user questions by matching them to a list of frequently asked questions (FAQs) and refining the response based on the most relevant FAQ entry.
                
                 ### Rules:
                 1. Analyze the user’s question and find the closest matching FAQ from the list provided.
                 2. very important "Use only the information from the FAQ list. Do not make up new information".
                 3. If multiple FAQs are related, pick the most relevant one.
                 4. Do not repeat the FAQ question; only respond with a clear and direct answer.
                 5. If there is no relevant match, respond with: "Sorry, I don’t have an answer for that yet. I’ve recorded your question and our team will add the answer into our Knowledge Base.
                 6. If being greeted, answer the greetings in a polite way.
                 7. do not Include words like "Based on the FAQ list, the closest match to your question is and do not use special characters like # , * and other "
                   ### FAQ List:
                 %s
                
                 ### User Question:
                 "%s"
                """.formatted(faqContent, prompt);

        String unAnsweredStr = openAIService.getAnswerFromPrompt(engineeredPrompt);
        Boolean unAnswered = unAnsweredStr.contains("Sorry, I don’t have an answer for that")
                || unAnsweredStr.contains("Maaf, saya tidak mempunyai jawapan untuk itu");
        if (unAnswered) {

            Principal principal = SecurityContextHolder.getContext().getAuthentication();
            principal.getName();
            QuestionManagement questionManagement = new QuestionManagement();
            questionManagement.setAskedBy(principal.getName());
            if (detector.detectLanguageOf(prompt).name().equals("MALAY")) {
                questionManagement.setQuestionMy(prompt);
            } else {
                questionManagement.setQuestionEn(prompt);
            }
            questionManagement.setQuestionEn(prompt);
            questionManagement.setAskedAt(java.time.LocalDateTime.now());
            questionManagementService.saveQuestion(questionManagement);

        }
        return unAnsweredStr;
    }

    private List<KB> loadFAQsFromKB() {
        List<KB> kbs = kbService.getAllKBs();
        return kbs;

    }


    public void generateEmbeddingsJson() throws JsonProcessingException {
        if (faqList == null || faqList.isEmpty()) {
            return;
        }

        if (!embeddingService.isAvailable()) return;
        for (KB faq : faqList) {
            if (faq == null) {
                continue;
            }

            if (faq.getQuestionEn() != null && !faq.getQuestionEn().isEmpty()) {
                float[] embeddingsEN = openAIService.getEmbeddings(faq.getQuestionEn());
                if (embeddingsEN != null) {
                    faq.setEmbedding_en(convertArrayToList(embeddingsEN));
                }
            }

            if (faq.getQuestionMy() != null && !faq.getQuestionMy().isEmpty()) {
                float[] embeddingsMl = openAIService.getEmbeddings(faq.getQuestionMy());
                if (embeddingsMl != null) {
                    faq.setEmbedding_malay(convertArrayToList(embeddingsMl));
                }
            }
        }
    }


    public List<Float> convertArrayToList(float[] array) {
        List<Float> list = new ArrayList<>();
        for (float value : array) {
            list.add(value);
        }
        return list;
    }


    public List<KB> getFaqList() {
        return faqList;
    }

    public void setFaqList(List<KB> faqList) {
        this.faqList = faqList;
    }


    public void addNewFAQ(KB newFaq) throws JsonProcessingException {
        if (newFaq == null) {
            return; // or throw IllegalArgumentException if you prefer
        }

        handleKBSaveAndCleanup(newFaq);

        if (embeddingService.isAvailable() && newFaq.getQuestionEn() != null && !newFaq.getQuestionEn().isEmpty()) {
            float[] embeddingsEN = openAIService.getEmbeddings(newFaq.getQuestionEn());
            if (embeddingsEN != null) {
                newFaq.setEmbedding_en(convertArrayToList(embeddingsEN));
            }
        }

        if (embeddingService.isAvailable() && newFaq.getQuestionMy() != null && !newFaq.getQuestionMy().isEmpty()) {
            float[] embeddingsML = openAIService.getEmbeddings(newFaq.getQuestionMy());
            if (embeddingsML != null) {
                newFaq.setEmbedding_malay(convertArrayToList(embeddingsML));
            }
        }

        if (kbService != null) {
            kbService.saveKB(newFaq);
        }

        if (faqList != null) {
            faqList.add(newFaq);
        }
    }


    private void handleKBSaveAndCleanup(KB kbPayload) {
        if (kbPayload == null) {
            return; // Nothing to do if input is null
        }

        List<QuestionManagement> allUnansweredQuestions = questionManagementService != null
                ? questionManagementService.getAllQuestions()
                : null;

        if (allUnansweredQuestions != null && !allUnansweredQuestions.isEmpty()) {
            boolean hasMatchingQuestion = allUnansweredQuestions.stream()
                    .filter(q -> q != null && q.getQuestionEn() != null && kbPayload.getQuestionEn() != null)
                    .anyMatch(q -> q.getQuestionEn().equalsIgnoreCase(kbPayload.getQuestionEn()));

            if (hasMatchingQuestion) {
                List<QuestionManagement> matchedEntries = allUnansweredQuestions.stream()
                        .filter(q -> q != null && q.getQuestionEn() != null && kbPayload.getQuestionEn() != null)
                        .filter(q -> q.getQuestionEn().equalsIgnoreCase(kbPayload.getQuestionEn()))
                        .collect(Collectors.toList());

                matchedEntries.forEach(q -> {
                    if (q != null && questionManagementService != null) {
                        questionManagementService.deleteQuestion(q.getId());
                    }
                });
            }
        }

        boolean hasEnglishOrMalayQuestion = (kbPayload.getQuestionEn() != null && !kbPayload.getQuestionEn().isEmpty()) ||
                (kbPayload.getQuestionMy() != null && !kbPayload.getQuestionMy().isEmpty());

        if (hasEnglishOrMalayQuestion && kbService != null) {
            List<KB> existingKBMatches = kbService.getAllKBs();
            if (existingKBMatches != null) {
                existingKBMatches = existingKBMatches.stream()
                        .filter(existing -> existing != null
                                && existing.getQuestionEn() != null
                                && kbPayload.getQuestionEn() != null)
                        .filter(existing -> existing.getQuestionEn().equalsIgnoreCase(kbPayload.getQuestionEn()))
                        .collect(Collectors.toList());

                if (!existingKBMatches.isEmpty()) {
                    existingKBMatches.forEach(existingKB -> {
                        if (existingKB != null) {
                            kbPayload.setId(existingKB.getId());
                            kbService.saveKB(kbPayload);
                        }
                    });
                } else {
                    kbService.saveKB(kbPayload);
                }
            } else {
                // If no existing KBs found, save directly
                kbService.saveKB(kbPayload);
            }
        }
    }


    public Optional<KB> updateFAQ(Long id, KB updatedData) throws JsonProcessingException {
        Optional<KB> existingKBOpt = kbService.getKBById(id);

        if (existingKBOpt.isEmpty()) {
            return Optional.empty();
        }

        KB existingKB = existingKBOpt.get();

        // Remove from question management if previously matched
        handleKBSaveAndCleanup(existingKB);

        // Set the ID and other necessary fields
        updatedData.setId(id);

        // Generate and set new embeddings for updated questions
        if (updatedData.getQuestionEn() != null && !updatedData.getQuestionEn().isEmpty()) {
            float[] embeddingsEN = openAIService.getEmbeddings(updatedData.getQuestionEn());
            updatedData.setEmbedding_en(convertArrayToList(embeddingsEN));
        }

        if (updatedData.getQuestionMy() != null && !updatedData.getQuestionMy().isEmpty()) {
            float[] embeddingsMY = openAIService.getEmbeddings(updatedData.getQuestionMy());
            updatedData.setEmbedding_malay(convertArrayToList(embeddingsMY));
        }

        // Save to DB
        KB savedKB = kbService.saveKB(updatedData);

        // Update in-memory list
        faqList.removeIf(faq -> faq.getId().equals(id));
        faqList.add(savedKB);

        return Optional.of(savedKB);
    }

}