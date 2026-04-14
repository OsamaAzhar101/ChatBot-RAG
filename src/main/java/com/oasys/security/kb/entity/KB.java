package com.oasys.security.kb.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "KB")
public class KB {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 500) // Increase length
    private String module;

    @Column(length = 500) // Increase length
    private String category;

    @Column(name = "intent_tag", length = 500) // Increase length
    private String intentTag;

    @Column(name = "question_en", columnDefinition = "TEXT") // Change to TEXT
    private String questionEn;

    @Column(name = "answer_en", columnDefinition = "TEXT") // Change to TEXT
    private String answerEn;

    @Column(name = "question_my", columnDefinition = "TEXT") // Change to TEXT
    private String questionMy;

    @Column(name = "answer_my", columnDefinition = "TEXT") // Change to TEXT
    private String answerMy;

    @Column(name = "alt_phrases", columnDefinition = "TEXT")
    private String altPhrases;

    @Column(length = 255) // Keep default length or adjust as needed
    private String status;

    @Column(name = "ver", length = 255) // Keep default length or adjust as needed
    private String version;

    @Column(name = "last_updated")
    private LocalDateTime lastUpdated;

    @Column(name = "source_ref", columnDefinition = "TEXT") // Change to TEXT
    private String sourceRef;

    @Column(name = "video_url", columnDefinition = "TEXT") // Change to TEXT
    private String videoUrl;

    @ElementCollection
    private List<Float> embedding_en;

    @ElementCollection
    private List<Float> embedding_malay;

    @PrePersist
    @PreUpdate
    public void lowercaseQuestions() {
        if (this.questionEn != null) {
            this.questionEn = this.questionEn.toLowerCase();
        }
        if (this.questionMy != null) {
            this.questionMy = this.questionMy.toLowerCase();
        }
    }
}
