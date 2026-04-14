package com.oasys.security.openai.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GptKeyDTO {
    private Long id;
    private String gptKey;
    private String status;
    private String label;
    private LocalDate lastUpdated;

}