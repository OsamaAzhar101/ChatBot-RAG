package com.oasys.security.kb.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.oasys.security.kb.service.KBService;
import com.oasys.security.kb.entity.KB;

import com.oasys.security.manageQuestion.entity.QuestionManagement;
import com.oasys.security.manageQuestion.service.QuestionManagementService;
import com.oasys.security.openai.service.FAQService;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/kb")
public class KBController {

    @Autowired
    private KBService kbService;

    @Autowired
    private FAQService faqService;

    @Autowired
    private QuestionManagementService questionManagementService;

    @GetMapping
    public Page<KB> getAllKBs(@RequestParam(defaultValue = "0") int page,
                              @RequestParam(defaultValue = "20") int size) {
        return kbService.getAllKBs(page, size);
    }

    @GetMapping("/all")
    public List<KB> getAllKBsWithoutPagination() {
        return kbService.getAllKBs().stream().collect(Collectors.toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<KB> getKBById(@PathVariable Long id) {
        return kbService.getKBById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }



    @PostMapping
    public KB addNewKB(@RequestBody KB kbPayload) throws JsonProcessingException {

        try {
            faqService.addNewFAQ(kbPayload);
        } catch (Exception ex) {
            System.out.println("Error generating embeddings: " + ex.getMessage());
        }

        return kbPayload;
    }

    @PutMapping("/{id}")
    public ResponseEntity<KB> updateKB(@PathVariable Long id, @RequestBody KB kb) throws JsonProcessingException {
        Optional<KB> updatedKB = faqService.updateFAQ(id, kb);
        return updatedKB.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }


    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteKB(@PathVariable Long id) {
        if (kbService.getKBById(id).isPresent()) {
            kbService.deleteKB(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/count")
    public long countKBs() {
        return kbService.countAllKBs();
    }


    @PostMapping("/import")
    public ResponseEntity<String> importKBFromExcel(@RequestParam("file") MultipartFile file) {

        return kbService.importKBFromExcel(file);

    }

    @GetMapping("/unique-modules")
    public List<String> getUniqueModules() {
        return kbService.getUniqueModules();
    }

    @GetMapping("/unique-categories")
    public List<String> getUniqueCategories() {
        return kbService.getUniqueCategories();
    }

}