package com.legalcasemanagement.controller;

import com.legalcasemanagement.dto.CaseDTO;
import com.legalcasemanagement.entity.Case;
import com.legalcasemanagement.service.CaseService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/cases")
public class CaseController {

    @Autowired
    private CaseService caseService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<CaseDTO> createCase(@RequestBody CaseDTO caseDTO) {
        CaseDTO createdCase = caseService.createCase(caseDTO);
        return new ResponseEntity<>(createdCase, HttpStatus.CREATED);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<Page<CaseDTO>> getAllCases(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy) {
        Page<CaseDTO> casePage = caseService.getAllCases(page, size, sortBy);
        return ResponseEntity.ok(casePage);
    }

    @GetMapping("/search")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<Page<CaseDTO>> searchCases(@RequestParam("search") String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<CaseDTO> results = caseService.searchCases(search, page, size);
        return ResponseEntity.ok(results);
    }

    @GetMapping("/filter/status/{status}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<Page<CaseDTO>> filterByStatus(
            @PathVariable Case.CaseStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<CaseDTO> filteredCases = caseService.filterByStatus(status, page, size);
        return ResponseEntity.ok(filteredCases);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<CaseDTO> getCaseById(@PathVariable Long id) {
        CaseDTO caseDTO = caseService.getCaseById(id);
        return ResponseEntity.ok(caseDTO);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<CaseDTO> updateCase(@PathVariable Long id, @RequestBody CaseDTO caseDTO) {
        CaseDTO updatedCase = caseService.updateCase(id, caseDTO);
        return ResponseEntity.ok(updatedCase);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteCase(@PathVariable Long id) {
        caseService.deleteCase(id);
        return ResponseEntity.ok("Case deleted successfully");
    }
}