package com.oasys.security.kb.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.oasys.security.kb.repository.KBRepository;
import com.oasys.security.kb.entity.KB;

import com.oasys.security.manageQuestion.entity.QuestionManagement;
import com.oasys.security.manageQuestion.service.QuestionManagementService;
import com.oasys.security.openai.service.FAQService;
import com.oasys.security.openai.service.OpenAIService;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.Reader;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class KBService {

    @Autowired
    private QuestionManagementService questionManagementService;

    @Autowired
    private  OpenAIService openAIService;

    @Autowired
    private KBRepository kbRepository;

    @Autowired
    @Lazy
    private FAQService faqService;


    public Page<KB> getAllKBs(int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        return kbRepository.findAll(pageable);
    }

    public List<KB> getAllKBs() {
        return kbRepository.findAll();
    }

    public Optional<KB> getKBById(Long id) {
        return kbRepository.findById(id);
    }

    public KB saveKB(KB kb) {
        return kbRepository.save(kb);
    }

    public void deleteKB(Long id) {
        kbRepository.deleteById(id);
    }


    public long countAllKBs() {
        return kbRepository.count();
    }

    public ResponseEntity<String> importKBFromExcel(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body("File is empty or not provided.");
        }

        if (file.getOriginalFilename().endsWith(".xlsx")) {
            try (InputStream inputStream = file.getInputStream();
                 Workbook workbook = new XSSFWorkbook(inputStream)) {

                Sheet sheet = workbook.getSheetAt(0);
                List<KB> kbList = new ArrayList<>();

                for (int i = 1; i <= sheet.getLastRowNum(); i++) {
                    Row row = sheet.getRow(i);
                    KB kb = new KB();
                    kb.setModule(row.getCell(0).getStringCellValue());
                    kb.setCategory(row.getCell(1).getStringCellValue());
                    kb.setIntentTag(row.getCell(2).getStringCellValue());
                    kb.setQuestionEn(row.getCell(3).getStringCellValue());
                    kb.setAnswerEn(row.getCell(4).getStringCellValue());
                    kb.setQuestionMy(row.getCell(5).getStringCellValue());
                    kb.setAnswerMy(row.getCell(6).getStringCellValue());
                    kb.setAltPhrases(row.getCell(7).getStringCellValue());
                    kb.setStatus(row.getCell(8).getStringCellValue());
                    kb.setVersion(row.getCell(9).getStringCellValue());

                    kb.setSourceRef(row.getCell(11).getStringCellValue());
                    kb.setVideoUrl(row.getCell(12).getStringCellValue());


                    processKBEmbeddingsAndAddToFAQ(kb);


                    kbList.add(kb);
                }




                kbRepository.saveAll(kbList);
                return ResponseEntity.ok("KB data imported successfully!");
            } catch (Exception e) {
                return ResponseEntity.status(500).body("Failed to import KB data: " + e.getMessage());
            }


        }

        if (file.getOriginalFilename().endsWith(".csv")) {
            return importKBFromCSV(file);
        }


        return ResponseEntity.badRequest().body("Invalid file type. Please upload a valid .xlsx or .csv file.");
    }


    public ResponseEntity<String> importKBFromCSV(MultipartFile file) {
        try (InputStream inputStream = file.getInputStream();
             Reader reader = new InputStreamReader(inputStream);
             CSVParser csvParser = new CSVParser(reader, CSVFormat.DEFAULT.withHeader())) {

            List<KB> kbList = new ArrayList<>();

            for (CSVRecord record : csvParser) {
                KB kb = new KB();

                kb.setModule(record.get("Module"));
                kb.setCategory(record.get("Category"));
                kb.setIntentTag(record.get("intent_tag"));
                kb.setQuestionEn(record.get("question_en"));
                kb.setAnswerEn(record.get("answer_en"));
                kb.setQuestionMy(record.get("question_my"));
                kb.setAnswerMy(record.get("answer_my"));
                kb.setAltPhrases(record.get("alt_phrases"));
                kb.setStatus(record.get("status"));
                kb.setVersion(record.get("Ver"));
                kb.setLastUpdated(record.get("last_updated") != null && !record.get("last_updated").isBlank()
                        ? LocalDate.parse(record.get("last_updated"), DateTimeFormatter.ofPattern("d/M/yyyy")).atStartOfDay()
                        : LocalDateTime.now());
                kb.setSourceRef(record.get("source_ref"));
                kb.setVideoUrl(record.get("video_url"));

                processKBEmbeddingsAndAddToFAQ(kb);
                kbList.add(kb);
            }

            kbRepository.saveAll(kbList);
            return ResponseEntity.ok("KB data imported successfully from CSV!");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Failed to import KB data from CSV: " + e.getMessage());
        }
    }

    private void processKBEmbeddingsAndAddToFAQ(KB kb) throws JsonProcessingException {
        if (kb.getQuestionEn() != null && !kb.getQuestionEn().isEmpty()) {
            float[] embeddingsEN = openAIService.getEmbeddings(kb.getQuestionEn());
            if (embeddingsEN != null) {
                kb.setEmbedding_en(faqService.convertArrayToList(embeddingsEN));
            }
        }

        if (kb.getQuestionMy() != null && !kb.getQuestionMy().isEmpty()) {
            float[] embeddingsML = openAIService.getEmbeddings(kb.getQuestionMy());
            if (embeddingsML != null) {
                kb.setEmbedding_malay(faqService.convertArrayToList(embeddingsML));
            }
        }

        if (faqService.getFaqList() != null ) {
            faqService.getFaqList().add(kb);
        }
    }


    public List<String> getUniqueModules() {
        return kbRepository.findDistinctModules();
    }

    public List<String> getUniqueCategories() {
        return kbRepository.findDistinctCategories();
    }
}