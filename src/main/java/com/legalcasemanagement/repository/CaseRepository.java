package com.legalcasemanagement.repository;

import com.legalcasemanagement.entity.Case;
import com.legalcasemanagement.entity.Client;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Repository
public interface CaseRepository extends JpaRepository<Case, Long> {

    Page<Case> findByCaseStatus(Case.CaseStatus status, Pageable pageable);

    long countByCaseStatus(Case.CaseStatus status);

    Page<Case> findByClient(Client client, Pageable pageable);

    Page<Case> findByCaseType(String caseType, Pageable pageable);

    Page<Case> findByCaseStatusAndCaseStatus(Case.CaseStatus status1, Case.CaseStatus status2, Pageable pageable);

    @Query("SELECT c FROM Case c WHERE c.caseNumber LIKE %:search% OR c.caseTitle LIKE %:search% OR c.client.fullName LIKE %:search%")
    Page<Case> searchCases(@Param("search") String search, Pageable pageable);

    Optional<Case> findByCaseNumber(String caseNumber);
}