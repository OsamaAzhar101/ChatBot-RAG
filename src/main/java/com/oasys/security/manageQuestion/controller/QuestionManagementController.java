package com.oasys.security.manageQuestion.controller;

import com.oasys.security.manageQuestion.entity.QuestionManagement;
import com.oasys.security.manageQuestion.service.QuestionManagementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/questions")
public class QuestionManagementController {

    @Autowired
    private QuestionManagementService questionManagementService;

    // Retrieve all questions
    @GetMapping
    public ResponseEntity<List<QuestionManagement>> getAllQuestions() {
        List<QuestionManagement> questions = questionManagementService.getAllQuestions();
        return ResponseEntity.ok(questions);
    }

    // Retrieve a question by ID
    @GetMapping("/{id}")
    public ResponseEntity<QuestionManagement> getQuestionById(@PathVariable Long id) {
        Optional<QuestionManagement> question = questionManagementService.getQuestionById(id);
        return question.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Save a new question
    @PostMapping
    public ResponseEntity<QuestionManagement> saveQuestion(@RequestBody QuestionManagement question) {
        QuestionManagement savedQuestion = questionManagementService.saveQuestion(question);
        return ResponseEntity.ok(savedQuestion);
    }

    // Delete a question by ID
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteQuestion(@PathVariable Long id) {
        questionManagementService.deleteQuestion(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/count")
    public ResponseEntity<Long> getTotalQuestionCount() {
        long count = questionManagementService.countTotalQuestions();
        return ResponseEntity.ok(count);


    }
}