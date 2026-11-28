package com.legalcasemanagement.repository;

import com.legalcasemanagement.entity.Case;
import com.legalcasemanagement.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {

    List<Document> findByLegalCase(Case caseEntity);

    @Query("SELECT d FROM Document d WHERE d.originalFilename LIKE %:search% OR d.fileName LIKE %:search%")
    List<Document> searchDocuments(@Param("search") String search);

    Optional<Document> findByFilePath(String filePath);
}