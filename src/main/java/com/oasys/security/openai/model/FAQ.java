package com.oasys.security.openai.model;


import jakarta.persistence.*;
import lombok.Data;

import java.util.List;

@Data

@Entity
public class FAQ {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO) // Auto generates an ID
    private Long id;

    private String question;
    private String answer;

    // Use List<Float> for storing embedding as a collection of floats
    @ElementCollection(fetch = FetchType.LAZY) // This tells JPA to persist the list in a separate table
    private List<Float> embedding;

    // Default constructor for JPA
    public FAQ() {
    }

    public FAQ(String question, String answer, List<Float> embedding) {
        this.question = question;
        this.answer = answer;
        this.embedding = embedding;
    }
}
