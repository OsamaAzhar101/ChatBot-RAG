package com.oasys.security.openai.controller;

import com.oasys.security.openai.dto.GptKeyDTO;
import com.oasys.security.openai.service.GptKeyService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/gpt-keys")
public class GptKeyController {

    @Autowired
    private GptKeyService gptKeyService;

    @GetMapping
    public ResponseEntity<List<GptKeyDTO>> getAllKeys() {
        return ResponseEntity.ok(gptKeyService.getAllKeys());
    }

    @GetMapping("/{id}")
    public ResponseEntity<GptKeyDTO> getKeyById(@PathVariable Long id) {
        GptKeyDTO gptKeyDTO = gptKeyService.getKeyById(id);
        if (gptKeyDTO != null) {
            return ResponseEntity.ok(gptKeyDTO);
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<GptKeyDTO> createKey(@RequestBody GptKeyDTO gptKeyDTO) {
        return ResponseEntity.ok(gptKeyService.createKey(gptKeyDTO));
    }

    @PutMapping("/{id}")
    public ResponseEntity<GptKeyDTO> updateKey(@PathVariable Long id, @RequestBody GptKeyDTO gptKeyDTO) {
        GptKeyDTO updatedKey = gptKeyService.updateKey(id, gptKeyDTO);
        if (updatedKey != null) {
            return ResponseEntity.ok(updatedKey);
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteKey(@PathVariable Long id) {
        gptKeyService.deleteKey(id);
        return ResponseEntity.noContent().build();
    }
}