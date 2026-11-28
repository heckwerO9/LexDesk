package com.legalcasemanagement.controller;

import com.legalcasemanagement.dto.HearingDTO;
import com.legalcasemanagement.service.HearingService;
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
@RequestMapping("/api/hearings")
public class HearingController {

    @Autowired
    private HearingService hearingService;

    @PostMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<HearingDTO> scheduleHearing(@RequestBody HearingDTO hearingDTO) {
        HearingDTO scheduledHearing = hearingService.scheduleHearing(hearingDTO);
        return new ResponseEntity<>(scheduledHearing, HttpStatus.CREATED);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<Page<HearingDTO>> getAllHearings(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy) {
        Page<HearingDTO> hearingPage = hearingService.getAllHearings(page, size, sortBy);
        return ResponseEntity.ok(hearingPage);
    }

    @GetMapping("/upcoming")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<List<HearingDTO>> getUpcomingHearings() {
        List<HearingDTO> upcomingHearings = hearingService.getUpcomingHearings();
        return ResponseEntity.ok(upcomingHearings);
    }

    @GetMapping("/past")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<List<HearingDTO>> getPastHearings() {
        List<HearingDTO> pastHearings = hearingService.getPastHearings();
        return ResponseEntity.ok(pastHearings);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<HearingDTO> getHearingById(@PathVariable Long id) {
        HearingDTO hearingDTO = hearingService.getHearingById(id);
        return ResponseEntity.ok(hearingDTO);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ADVOCATE') or hasRole('STAFF')")
    public ResponseEntity<HearingDTO> updateHearing(@PathVariable Long id, @RequestBody HearingDTO hearingDTO) {
        HearingDTO updatedHearing = hearingService.updateHearing(id, hearingDTO);
        return ResponseEntity.ok(updatedHearing);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteHearing(@PathVariable Long id) {
        hearingService.deleteHearing(id);
        return ResponseEntity.ok("Hearing deleted successfully");
    }
}