package com.oasys.security.manageQuestion.service;

import com.oasys.security.manageQuestion.entity.QuestionManagement;
import com.oasys.security.manageQuestion.repository.QuestionManagementRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class QuestionManagementService {

    @Autowired
    private QuestionManagementRepository questionManagementRepository;

    public long countTotalQuestions() {
        return questionManagementRepository.count();
    }
    // Retrieve all questions
    public List<QuestionManagement> getAllQuestions() {
        return questionManagementRepository.findAll();
    }

    // Retrieve a question by ID
    public Optional<QuestionManagement> getQuestionById(Long id) {
        return questionManagementRepository.findById(id);
    }

    // Save a new question
    public QuestionManagement saveQuestion(QuestionManagement question) {
        return questionManagementRepository.save(question);
    }

    // Delete a question by ID
    public void deleteQuestion(Long id) {
        questionManagementRepository.deleteById(id);
    }
}