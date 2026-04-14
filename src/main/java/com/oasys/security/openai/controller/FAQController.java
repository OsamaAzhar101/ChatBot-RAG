package com.oasys.security.openai.controller;

import com.oasys.security.openai.service.FAQService;
import com.oasys.security.openai.service.OpenAIService;
import com.fasterxml.jackson.core.JsonProcessingException;

import lombok.RequiredArgsConstructor;
import org.json.JSONException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RequiredArgsConstructor
@RestController
@RequestMapping("/api/faqs")
@CrossOrigin(origins = "*") // Allow frontend access
public class FAQController {

    @Autowired
    FAQService faqService;

    private final OpenAIService openAIService;


    @GetMapping("/refined-answer")
    public ResponseEntity<?> getRefinedAnswer(@RequestParam String prompt) throws JsonProcessingException {

                String refinedAnswer = faqService.getRefinedAnswerFromFAQ(prompt);
            return ResponseEntity.ok().body(refinedAnswer); // HTTP 200 OK with response body

    }

//    @GetMapping("/refined-answer")
//    public String getRefinedAnswer(@RequestParam String prompt) throws JsonProcessingException {
//        return faqService.getRefinedAnswerFromFAQ(prompt);
//    }


}
