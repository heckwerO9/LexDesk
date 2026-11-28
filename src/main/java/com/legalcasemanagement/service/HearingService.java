package com.legalcasemanagement.service;

import com.legalcasemanagement.entity.Case;
import com.legalcasemanagement.entity.Hearing;
import com.legalcasemanagement.exception.ResourceNotFoundException;
import com.legalcasemanagement.repository.CaseRepository;
import com.legalcasemanagement.repository.HearingRepository;
import com.legalcasemanagement.dto.HearingDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class HearingService {

    @Autowired
    private HearingRepository hearingRepository;

    @Autowired
    private CaseRepository caseRepository;

    public HearingDTO scheduleHearing(HearingDTO hearingDTO) {
        Case caseEntity = caseRepository.findById(hearingDTO.getCaseId())
                .orElseThrow(() -> new ResourceNotFoundException("Case not found with id: " + hearingDTO.getCaseId()));

        Hearing hearing = new Hearing();
        hearing.setLegalCase(caseEntity);
        hearing.setHearingDate(hearingDTO.getHearingDate());
        hearing.setHearingTime(hearingDTO.getHearingTime());
        hearing.setCourtRoom(hearingDTO.getCourtRoom());
        hearing.setJudge(hearingDTO.getJudge());
        hearing.setHearingPurpose(hearingDTO.getHearingPurpose());

        Hearing savedHearing = hearingRepository.save(hearing);

        // Convert to DTO
        HearingDTO result = new HearingDTO();
        result.setId(savedHearing.getId());
        result.setCaseId(savedHearing.getLegalCase().getId());
        result.setHearingDate(savedHearing.getHearingDate());
        result.setHearingTime(savedHearing.getHearingTime());
        result.setCourtRoom(savedHearing.getCourtRoom());
        result.setJudge(savedHearing.getJudge());
        result.setHearingPurpose(savedHearing.getHearingPurpose());
        result.setHearingNotes(savedHearing.getHearingNotes());
        result.setHearingOutcome(savedHearing.getHearingOutcome());

        return result;
    }

    public HearingDTO getHearingById(Long id) {
        Hearing hearing = hearingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hearing not found with id: " + id));

        HearingDTO dto = new HearingDTO();
        dto.setId(hearing.getId());
        dto.setCaseId(hearing.getLegalCase().getId());
        dto.setHearingDate(hearing.getHearingDate());
        dto.setHearingTime(hearing.getHearingTime());
        dto.setCourtRoom(hearing.getCourtRoom());
        dto.setJudge(hearing.getJudge());
        dto.setHearingPurpose(hearing.getHearingPurpose());
        dto.setHearingNotes(hearing.getHearingNotes());
        dto.setHearingOutcome(hearing.getHearingOutcome());

        return dto;
    }

    public Page<HearingDTO> getAllHearings(int page, int size, String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        Page<Hearing> hearingPage = hearingRepository.findAll(pageable);

        return hearingPage.map(hearing -> {
            HearingDTO dto = new HearingDTO();
            dto.setId(hearing.getId());
            dto.setCaseId(hearing.getLegalCase().getId());
            dto.setHearingDate(hearing.getHearingDate());
            dto.setHearingTime(hearing.getHearingTime());
            dto.setCourtRoom(hearing.getCourtRoom());
            dto.setJudge(hearing.getJudge());
            dto.setHearingPurpose(hearing.getHearingPurpose());
            dto.setHearingNotes(hearing.getHearingNotes());
            dto.setHearingOutcome(hearing.getHearingOutcome());
            return dto;
        });
    }

    public List<HearingDTO> getUpcomingHearings() {
        List<Hearing> hearings = hearingRepository.findUpcomingHearings();

        return hearings.stream().map(hearing -> {
            HearingDTO dto = new HearingDTO();
            dto.setId(hearing.getId());
            dto.setCaseId(hearing.getLegalCase().getId());
            dto.setHearingDate(hearing.getHearingDate());
            dto.setHearingTime(hearing.getHearingTime());
            dto.setCourtRoom(hearing.getCourtRoom());
            dto.setJudge(hearing.getJudge());
            dto.setHearingPurpose(hearing.getHearingPurpose());
            dto.setHearingNotes(hearing.getHearingNotes());
            dto.setHearingOutcome(hearing.getHearingOutcome());
            return dto;
        }).collect(Collectors.toList());
    }

    public List<HearingDTO> getPastHearings() {
        List<Hearing> hearings = hearingRepository.findPastHearings();

        return hearings.stream().map(hearing -> {
            HearingDTO dto = new HearingDTO();
            dto.setId(hearing.getId());
            dto.setCaseId(hearing.getLegalCase().getId());
            dto.setHearingDate(hearing.getHearingDate());
            dto.setHearingTime(hearing.getHearingTime());
            dto.setCourtRoom(hearing.getCourtRoom());
            dto.setJudge(hearing.getJudge());
            dto.setHearingPurpose(hearing.getHearingPurpose());
            dto.setHearingNotes(hearing.getHearingNotes());
            dto.setHearingOutcome(hearing.getHearingOutcome());
            return dto;
        }).collect(Collectors.toList());
    }

    public HearingDTO updateHearing(Long id, HearingDTO hearingDTO) {
        Hearing existingHearing = hearingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hearing not found with id: " + id));

        Case caseEntity = caseRepository.findById(hearingDTO.getCaseId())
                .orElseThrow(() -> new ResourceNotFoundException("Case not found with id: " + hearingDTO.getCaseId()));

        existingHearing.setLegalCase(caseEntity);
        existingHearing.setHearingDate(hearingDTO.getHearingDate());
        existingHearing.setHearingTime(hearingDTO.getHearingTime());
        existingHearing.setCourtRoom(hearingDTO.getCourtRoom());
        existingHearing.setJudge(hearingDTO.getJudge());
        existingHearing.setHearingPurpose(hearingDTO.getHearingPurpose());
        existingHearing.setHearingNotes(hearingDTO.getHearingNotes());

        Hearing updatedHearing = hearingRepository.save(existingHearing);

        HearingDTO result = new HearingDTO();
        result.setId(updatedHearing.getId());
        result.setCaseId(updatedHearing.getLegalCase().getId());
        result.setHearingDate(updatedHearing.getHearingDate());
        result.setHearingTime(updatedHearing.getHearingTime());
        result.setCourtRoom(updatedHearing.getCourtRoom());
        result.setJudge(updatedHearing.getJudge());
        result.setHearingPurpose(updatedHearing.getHearingPurpose());
        result.setHearingNotes(updatedHearing.getHearingNotes());
        result.setHearingOutcome(updatedHearing.getHearingOutcome());

        return result;
    }

    public void deleteHearing(Long id) {
        Hearing existingHearing = hearingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Hearing not found with id: " + id));

        logActivity("DELETE_HEARING", "Hearing", existingHearing.getId(), "Hearing deleted");

        hearingRepository.deleteById(id);
    }

    private void logActivity(String action, String entityType, Long entityId, String description) {
        System.out.println("Activity: " + action + " - " + entityType + " - " + entityId + " - " + description);
    }
}