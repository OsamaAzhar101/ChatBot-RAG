package com.oasys.security.openai.service;

import com.oasys.security.openai.dto.GptKeyDTO;
import com.oasys.security.openai.model.GptKey;
import com.oasys.security.openai.repository.GptKeyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class GptKeyService {

    @Autowired
    private GptKeyRepository gptKeyRepository;

    public List<GptKeyDTO> getAllKeys() {
        return gptKeyRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public GptKeyDTO getKeyById(Long id) {
        return gptKeyRepository.findById(id)
                .map(this::convertToDTO)
                .orElse(null);
    }

    public GptKeyDTO createKey(GptKeyDTO gptKeyDTO) {
        GptKey gptKey = convertToEntity(gptKeyDTO);

        if(gptKey.getLastUpdated() == null) {
            gptKey.setLastUpdated(LocalDate.now());

        }
        gptKey.setStatus(gptKey.getStatus().toLowerCase());
        GptKey savedKey = gptKeyRepository.save(gptKey);
        return convertToDTO(savedKey);
    }

    public GptKeyDTO updateKey(Long id, GptKeyDTO gptKeyDTO) {
        if (gptKeyRepository.existsById(id)) {
            GptKey gptKey = convertToEntity(gptKeyDTO);
            gptKey.setId(id);
            gptKey.setStatus(gptKey.getStatus().toLowerCase());
            if(gptKey.getLastUpdated() == null) {
                gptKey.setLastUpdated(java.time.LocalDate.now());

            }
            GptKey updatedKey = gptKeyRepository.save(gptKey);
            return convertToDTO(updatedKey);
        }
        return null;
    }

    public void deleteKey(Long id) {
        gptKeyRepository.deleteById(id);
    }

    private GptKeyDTO convertToDTO(GptKey gptKey) {
        return new GptKeyDTO(gptKey.getId(), gptKey.getGptKey(), gptKey.getStatus(), gptKey.getLabel(), gptKey.getLastUpdated());
    }

    private GptKey convertToEntity(GptKeyDTO gptKeyDTO) {
        return GptKey.builder()
                .gptKey(gptKeyDTO.getGptKey())
                .status(gptKeyDTO.getStatus())
                .label(gptKeyDTO.getLabel())
                .build();
    }

    public List<GptKeyDTO> getKeysByStatusActive() {
        List<GptKey> keys = gptKeyRepository.findByStatus("active");
        if (keys == null) {
            return List.of(); // Return an empty list if null
        }
        return keys.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

}