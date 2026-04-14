package com.oasys.security.manageQuestion.repository;

import com.oasys.security.manageQuestion.entity.QuestionManagement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface QuestionManagementRepository extends JpaRepository<QuestionManagement, Long> {
}