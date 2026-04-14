package com.oasys.security.openai.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.oasys.security.openai.dto.GptKeyDTO;

/**
 * AI Service using Groq API for chat (OpenAI-compatible).
 * Embeddings use Hugging Face (Groq has no embeddings endpoint).
 * API key: from DB (gpt_keys table, used for Groq keys) or groq.api-key env fallback.
 */
@Service
@RequiredArgsConstructor
public class OpenAIService {

    private static final String GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
    private static final String CHAT_MODEL = "llama-3.3-70b-versatile";

    public static String apiKey;

    @Value("${groq.api-key:}")
    private String groqApiKeyFallback;

    @Autowired
    GptKeyService gptKeyService;

    private final EmbeddingService embeddingService;

    @PostConstruct
    public void initializeActiveKeys() {
        apiKey = gptKeyService.getKeysByStatusActive() != null
                ? gptKeyService.getKeysByStatusActive().stream()
                .findFirst()
                .map(GptKeyDTO::getGptKey)
                .orElse(groqApiKeyFallback)
                : groqApiKeyFallback;
        if ((apiKey == null || apiKey.isBlank()) && (groqApiKeyFallback != null && !groqApiKeyFallback.isBlank())) {
            apiKey = groqApiKeyFallback;
        }
    }

    public String getAnswerFromPrompt(String prompt) {
        String key = (apiKey != null && !apiKey.isBlank()) ? apiKey : groqApiKeyFallback;
        if (key == null || key.isBlank()) {
            throw new RuntimeException("No Groq API key configured. Add one in Admin > API Keys or set GROQ_API_KEY env var.");
        }
        RestTemplate restTemplate = new RestTemplate();
        HttpHeaders headers = createHeaders(key);

        JSONObject body = new JSONObject()
                .put("model", CHAT_MODEL)
                .put("messages", new JSONArray().put(new JSONObject()
                        .put("role", "user")
                        .put("content", prompt)))
                .put("max_tokens", 350)
                .put("temperature", 0.7);

        ResponseEntity<String> response = restTemplate.postForEntity(
                GROQ_CHAT_URL, new HttpEntity<>(body.toString(), headers), String.class
        );

        if (response.getStatusCode() == HttpStatus.OK) {
            return new JSONObject(response.getBody())
                    .getJSONArray("choices")
                    .getJSONObject(0)
                    .getJSONObject("message")
                    .getString("content");
        } else {
            throw new RuntimeException("Failed to retrieve completion: " + response.getStatusCode());
        }
    }

    public float[] getEmbeddings(String input) throws JsonProcessingException {
        return embeddingService.getEmbeddings(input);
    }

    private HttpHeaders createHeaders(String key) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Bearer " + key);
        return headers;
    }
}