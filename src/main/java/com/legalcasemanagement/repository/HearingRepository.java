package com.legalcasemanagement.repository;

import com.legalcasemanagement.entity.Case;
import com.legalcasemanagement.entity.Hearing;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface HearingRepository extends JpaRepository<Hearing, Long> {

    List<Hearing> findByLegalCase(Case caseEntity);

    List<Hearing> findByHearingDateBetween(LocalDate startDate, LocalDate endDate);

    @Query("SELECT h FROM Hearing h WHERE h.hearingDate >= CURDATE() ORDER BY h.hearingDate ASC")
    List<Hearing> findUpcomingHearings();

    @Query("SELECT COUNT(h) FROM Hearing h WHERE h.hearingDate >= CURDATE()")
    long countUpcomingHearings();

    @Query("SELECT h FROM Hearing h WHERE h.hearingDate < CURDATE() ORDER BY h.hearingDate DESC")
    List<Hearing> findPastHearings();
}