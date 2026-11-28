package com.legalcasemanagement.service;

import com.legalcasemanagement.entity.Case;
import com.legalcasemanagement.entity.Client;
import com.legalcasemanagement.exception.ResourceNotFoundException;
import com.legalcasemanagement.repository.CaseRepository;
import com.legalcasemanagement.repository.ClientRepository;
import com.legalcasemanagement.dto.CaseDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class CaseService {

    @Autowired
    private CaseRepository caseRepository;

    @Autowired
    private ClientRepository clientRepository;

    public CaseDTO createCase(CaseDTO caseDTO) {
        // Check if client exists
        Client client = clientRepository.findById(caseDTO.getClientId())
                .orElseThrow(() -> new ResourceNotFoundException("Client not found with id: " + caseDTO.getClientId()));

        Case.CaseStatus status = caseDTO.getCaseStatus() != null ?
                caseDTO.getCaseStatus() : Case.CaseStatus.PENDING;

        Case caseEntity = new Case();
        caseEntity.setCaseNumber(caseDTO.getCaseNumber());
        caseEntity.setCaseTitle(caseDTO.getCaseTitle());
        caseEntity.setCaseType(caseDTO.getCaseType());
        caseEntity.setClient(client);
        caseEntity.setOpponentName(caseDTO.getOpponentName());
        caseEntity.setCourtName(caseDTO.getCourtName());
        caseEntity.setJudgeName(caseDTO.getJudgeName());
        caseEntity.setFilingDate(caseDTO.getFilingDate() != null ? caseDTO.getFilingDate() : LocalDate.now());
        caseEntity.setNextHearingDate(caseDTO.getNextHearingDate());
        caseEntity.setCaseDescription(caseDTO.getCaseDescription());
        caseEntity.setCaseStatus(status);
        caseEntity.setAssignedAdvocate(caseDTO.getAssignedAdvocate());

        Case savedCase = caseRepository.save(caseEntity);

        // Log activity
        logActivity("CREATE_CASE", "Case", savedCase.getId(), "Case created: " + savedCase.getCaseNumber());

        // Convert to DTO
        CaseDTO result = new CaseDTO();
        result.setId(savedCase.getId());
        result.setCaseNumber(savedCase.getCaseNumber());
        result.setCaseTitle(savedCase.getCaseTitle());
        result.setCaseType(savedCase.getCaseType());
        result.setClientId(savedCase.getClient() != null ? savedCase.getClient().getId() : null);
        result.setOpponentName(savedCase.getOpponentName());
        result.setCourtName(savedCase.getCourtName());
        result.setJudgeName(savedCase.getJudgeName());
        result.setFilingDate(savedCase.getFilingDate());
        result.setNextHearingDate(savedCase.getNextHearingDate());
        result.setCaseDescription(savedCase.getCaseDescription());
        result.setCaseStatus(savedCase.getCaseStatus());
        result.setAssignedAdvocate(savedCase.getAssignedAdvocate());

        return result;
    }

    public CaseDTO getCaseById(Long id) {
        Case caseEntity = caseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Case not found with id: " + id));

        CaseDTO dto = new CaseDTO();
        dto.setId(caseEntity.getId());
        dto.setCaseNumber(caseEntity.getCaseNumber());
        dto.setCaseTitle(caseEntity.getCaseTitle());
        dto.setCaseType(caseEntity.getCaseType());
        dto.setClientId(caseEntity.getClient() != null ? caseEntity.getClient().getId() : null);
        dto.setOpponentName(caseEntity.getOpponentName());
        dto.setCourtName(caseEntity.getCourtName());
        dto.setJudgeName(caseEntity.getJudgeName());
        dto.setFilingDate(caseEntity.getFilingDate());
        dto.setNextHearingDate(caseEntity.getNextHearingDate());
        dto.setCaseDescription(caseEntity.getCaseDescription());
        dto.setCaseStatus(caseEntity.getCaseStatus());
        dto.setAssignedAdvocate(caseEntity.getAssignedAdvocate());

        return dto;
    }

    public Page<CaseDTO> getAllCases(int page, int size, String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        Page<Case> casePage = caseRepository.findAll(pageable);

        return casePage.map(caseEntity -> {
            CaseDTO dto = new CaseDTO();
            dto.setId(caseEntity.getId());
            dto.setCaseNumber(caseEntity.getCaseNumber());
            dto.setCaseTitle(caseEntity.getCaseTitle());
            dto.setCaseType(caseEntity.getCaseType());
            dto.setClientId(caseEntity.getClient() != null ? caseEntity.getClient().getId() : null);
            dto.setOpponentName(caseEntity.getOpponentName());
            dto.setCourtName(caseEntity.getCourtName());
            dto.setJudgeName(caseEntity.getJudgeName());
            dto.setFilingDate(caseEntity.getFilingDate());
            dto.setNextHearingDate(caseEntity.getNextHearingDate());
            dto.setCaseDescription(caseEntity.getCaseDescription());
            dto.setCaseStatus(caseEntity.getCaseStatus());
            dto.setAssignedAdvocate(caseEntity.getAssignedAdvocate());
            return dto;
        });
    }

    public Page<CaseDTO> searchCases(String search, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Case> casePage = caseRepository.searchCases(search, pageable);

        return casePage.map(caseEntity -> {
            CaseDTO dto = new CaseDTO();
            dto.setId(caseEntity.getId());
            dto.setCaseNumber(caseEntity.getCaseNumber());
            dto.setCaseTitle(caseEntity.getCaseTitle());
            dto.setCaseType(caseEntity.getCaseType());
            dto.setClientId(caseEntity.getClient() != null ? caseEntity.getClient().getId() : null);
            dto.setOpponentName(caseEntity.getOpponentName());
            dto.setCourtName(caseEntity.getCourtName());
            dto.setJudgeName(caseEntity.getJudgeName());
            dto.setFilingDate(caseEntity.getFilingDate());
            dto.setNextHearingDate(caseEntity.getNextHearingDate());
            dto.setCaseDescription(caseEntity.getCaseDescription());
            dto.setCaseStatus(caseEntity.getCaseStatus());
            dto.setAssignedAdvocate(caseEntity.getAssignedAdvocate());
            return dto;
        });
    }

    public Page<CaseDTO> filterByStatus(Case.CaseStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<Case> casePage = caseRepository.findByCaseStatus(status, pageable);

        return casePage.map(caseEntity -> {
            CaseDTO dto = new CaseDTO();
            dto.setId(caseEntity.getId());
            dto.setCaseNumber(caseEntity.getCaseNumber());
            dto.setCaseTitle(caseEntity.getCaseTitle());
            dto.setCaseType(caseEntity.getCaseType());
            dto.setClientId(caseEntity.getClient() != null ? caseEntity.getClient().getId() : null);
            dto.setOpponentName(caseEntity.getOpponentName());
            dto.setCourtName(caseEntity.getCourtName());
            dto.setJudgeName(caseEntity.getJudgeName());
            dto.setFilingDate(caseEntity.getFilingDate());
            dto.setNextHearingDate(caseEntity.getNextHearingDate());
            dto.setCaseDescription(caseEntity.getCaseDescription());
            dto.setCaseStatus(caseEntity.getCaseStatus());
            dto.setAssignedAdvocate(caseEntity.getAssignedAdvocate());
            return dto;
        });
    }

    public CaseDTO updateCase(Long id, CaseDTO caseDTO) {
        Case existingCase = caseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Case not found with id: " + id));

        Client client = null;
        if (caseDTO.getClientId() != null) {
            client = clientRepository.findById(caseDTO.getClientId())
                    .orElseThrow(() -> new ResourceNotFoundException("Client not found with id: " + caseDTO.getClientId()));
        }

        existingCase.setCaseTitle(caseDTO.getCaseTitle());
        existingCase.setCaseType(caseDTO.getCaseType());
        existingCase.setClient(client);
        existingCase.setOpponentName(caseDTO.getOpponentName());
        existingCase.setCourtName(caseDTO.getCourtName());
        existingCase.setJudgeName(caseDTO.getJudgeName());
        existingCase.setFilingDate(caseDTO.getFilingDate() != null ? caseDTO.getFilingDate() : existingCase.getFilingDate());
        existingCase.setNextHearingDate(caseDTO.getNextHearingDate());
        existingCase.setCaseDescription(caseDTO.getCaseDescription());

        Case.CaseStatus status = caseDTO.getCaseStatus();
        if (status != null) {
            existingCase.setCaseStatus(status);
        }

        existingCase.setAssignedAdvocate(caseDTO.getAssignedAdvocate());

        Case updatedCase = caseRepository.save(existingCase);

        // Log activity
        logActivity("UPDATE_CASE", "Case", updatedCase.getId(), "Case updated: " + updatedCase.getCaseNumber());

        CaseDTO result = new CaseDTO();
        result.setId(updatedCase.getId());
        result.setCaseNumber(updatedCase.getCaseNumber());
        result.setCaseTitle(updatedCase.getCaseTitle());
        result.setCaseType(updatedCase.getCaseType());
        result.setClientId(updatedCase.getClient() != null ? updatedCase.getClient().getId() : null);
        result.setOpponentName(updatedCase.getOpponentName());
        result.setCourtName(updatedCase.getCourtName());
        result.setJudgeName(updatedCase.getJudgeName());
        result.setFilingDate(updatedCase.getFilingDate());
        result.setNextHearingDate(updatedCase.getNextHearingDate());
        result.setCaseDescription(updatedCase.getCaseDescription());
        result.setCaseStatus(updatedCase.getCaseStatus());
        result.setAssignedAdvocate(updatedCase.getAssignedAdvocate());

        return result;
    }

    public void deleteCase(Long id) {
        Case existingCase = caseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Case not found with id: " + id));

        // Check for associated hearings
        if (existingCase.getHearings() != null && !existingCase.getHearings().isEmpty()) {
            // We can still delete, but log it
            logActivity("DELETE_CASE", "Case", existingCase.getId(),
                    "Case deleted with " + existingCase.getHearings().size() + " associated hearings");
        } else {
            logActivity("DELETE_CASE", "Case", existingCase.getId(), "Case deleted: " + existingCase.getCaseNumber());
        }

        caseRepository.deleteById(id);
    }

    private void logActivity(String action, String entityType, Long entityId, String description) {
        // We'll create a simple activity log entry
        // In a full implementation, this would use the ActivityLog entity and UserDetailsContextHolder
        System.out.println("Activity: " + action + " - " + entityType + " - " + entityId + " - " + description);
    }
}