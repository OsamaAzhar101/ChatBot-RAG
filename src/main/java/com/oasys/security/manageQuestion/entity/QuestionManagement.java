package com.oasys.security.manageQuestion.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "question_management")
public class QuestionManagement {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Long id;

    private String askedBy;

    private LocalDateTime askedAt;

    private String module;

    private String category;

    @Column(name = "intent_tag")
    private String intentTag;

    @Column(name = "question_en")
    private String questionEn;

    @Column(name = "answer_en")
    private String answerEn;

    @Column(name = "question_my")
    private String questionMy;

    @Column(name = "answer_my")
    private String answerMy;

    @Column(name = "alt_phrases")
    private String altPhrases;

    private String status;

    @Column(name = "ver")
    private String version;
    @Column(name = "last_updated")
    private LocalDateTime lastUpdated;

    @Column(name = "source_ref")
    private String sourceRef;

    @Column(name = "video_url")
    private String videoUrl;
}
