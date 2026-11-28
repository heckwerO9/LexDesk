package com.legalcasemanagement.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public class HearingDTO {

    private Long id;

    @NotNull(message = "Case is required")
    private Long caseId;

    @NotNull(message = "Hearing date is required")
    @Future(message = "Hearing date must be in the future")
    private LocalDate hearingDate;

    @Pattern(regexp = "^([01]\\d|2[0-3]):([0-5]\\d)$", message = "Time must be in HH:mm format")
    private String hearingTime;

    @Size(max = 20, message = "Court room must not exceed 20 characters")
    private String courtRoom;

    @Size(max = 100, message = "Judge must not exceed 100 characters")
    private String judge;

    @Size(max = 200, message = "Hearing purpose must not exceed 200 characters")
    private String hearingPurpose;

    @Size(max = 500, message = "Hearing notes must not exceed 500 characters")
    private String hearingNotes;

    @Size(max = 500, message = "Hearing outcome must not exceed 500 characters")
    private String hearingOutcome;

    // Getters and Setters
    public Long getId() { return id; }

    public void setId(Long id) { this.id = id; }

    public Long getCaseId() { return caseId; }

    public void setCaseId(Long caseId) { this.caseId = caseId; }

    public LocalDate getHearingDate() { return hearingDate; }

    public void setHearingDate(LocalDate hearingDate) { this.hearingDate = hearingDate; }

    public String getHearingTime() { return hearingTime; }

    public void setHearingTime(String hearingTime) { this.hearingTime = hearingTime; }

    public String getCourtRoom() { return courtRoom; }

    public void setCourtRoom(String courtRoom) { this.courtRoom = courtRoom; }

    public String getJudge() { return judge; }

    public void setJudge(String judge) { this.judge = judge; }

    public String getHearingPurpose() { return hearingPurpose; }

    public void setHearingPurpose(String hearingPurpose) { this.hearingPurpose = hearingPurpose; }

    public String getHearingNotes() { return hearingNotes; }

    public void setHearingNotes(String hearingNotes) { this.hearingNotes = hearingNotes; }

    public String getHearingOutcome() { return hearingOutcome; }

    public void setHearingOutcome(String hearingOutcome) { this.hearingOutcome = hearingOutcome; }
}