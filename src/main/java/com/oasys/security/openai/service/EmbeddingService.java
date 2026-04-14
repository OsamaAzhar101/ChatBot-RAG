package com.oasys.security.openai.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import org.json.JSONArray;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

/**
 * Embedding service using Hugging Face Inference API.
 * Groq does not provide an embeddings endpoint, so we use Hugging Face for semantic search.
 * Set HUGGINGFACE_TOKEN or huggingface.api-key for embeddings.
 */
@Service
public class EmbeddingService {

    private static final String HF_EMBEDDINGS_URL = "https://api-inference.huggingface.co/models/sentence-transformers/all-MiniLM-L6-v2";

    @Value("${huggingface.api-key:}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    public boolean isAvailable() {
        return apiKey != null && !apiKey.isBlank();
    }

    public float[] getEmbeddings(String input) throws JsonProcessingException {
        if (!isAvailable()) {
            throw new IllegalStateException(
                "Embeddings require HUGGINGFACE_TOKEN. Groq does not support embeddings. " +
                "Get a free token at https://huggingface.co/settings/tokens");
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Bearer " + apiKey.trim());

        org.json.JSONObject body = new org.json.JSONObject().put("inputs", input);

        ResponseEntity<String> response = restTemplate.exchange(
                HF_EMBEDDINGS_URL,
                HttpMethod.POST,
                new HttpEntity<>(body.toString(), headers),
                String.class
        );

        if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
            Object parsed = new org.json.JSONTokener(response.getBody()).nextValue();
            if (parsed instanceof JSONArray arr) {
                if (arr.length() > 0) {
                    Object first = arr.get(0);
                    if (first instanceof JSONArray inner) {
                        return toFloatArray(inner);
                    }
                    if (first instanceof Number) {
                        return toFloatArray(arr);
                    }
                }
            }
        }
        throw new RuntimeException("Failed to retrieve embeddings: " + (response.getBody() != null ? response.getBody() : response.getStatusCode()));
    }

    private float[] toFloatArray(JSONArray arr) {
        float[] out = new float[arr.length()];
        for (int i = 0; i < arr.length(); i++) {
            out[i] = (float) arr.getDouble(i);
        }
        return out;
    }
}
