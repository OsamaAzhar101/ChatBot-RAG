    package com.oasys.security.openai.model;

    import jakarta.persistence.*;
    import lombok.AllArgsConstructor;
    import lombok.Builder;
    import lombok.Data;
    import lombok.NoArgsConstructor;

    import java.time.LocalDate;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    @Entity
    @Table(name = "gpt_keys")
    public class GptKey {

        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;

        @Column(name = "gpt_key", nullable = false, unique = true)
        private String gptKey;

        @Column(name = "status", nullable = false)
        private String status;

        @Column(name = "label", nullable = false) // Corrected column name
        private String label;

        @Column(name = "lastUpdated")
        private LocalDate lastUpdated;
    }