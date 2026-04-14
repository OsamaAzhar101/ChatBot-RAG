package com.oasys.security.kb.repository;

import com.oasys.security.kb.entity.KB;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

@Repository
public interface KBRepository extends JpaRepository<KB, Long> {
    // Add custom query methods if needed

    @Query("SELECT k FROM KB k")
    Page<KB> findAllKBs(Pageable pageable);

    @Query("SELECT DISTINCT k.module FROM KB k")
    List<String> findDistinctModules();

    @Query("SELECT DISTINCT k.category FROM KB k")
    List<String> findDistinctCategories();
}