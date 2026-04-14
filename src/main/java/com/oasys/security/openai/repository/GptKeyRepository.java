package com.oasys.security.openai.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.oasys.security.openai.model.GptKey;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GptKeyRepository extends JpaRepository<GptKey, Long> {

    List<GptKey> findByStatus(String status);
}