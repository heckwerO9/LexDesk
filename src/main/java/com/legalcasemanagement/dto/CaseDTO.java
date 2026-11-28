package com.legalcasemanagement.dto;

import jakarta.validation.constraints.*;
import java.time.LocalDate;
import com.legalcasemanagement.entity.Case;

public class CaseDTO {

    private Long id;

    @NotBlank(message = "Case number is required")
    @Size(max = 20, message = "Case number must not exceed 20 characters")
    private String caseNumber;

    @NotBlank(message = "Case title is required")
    @Size(max = 200, message = "Case title must not exceed 200 characters")
    private String caseTitle;

    @Size(max = 50, message = "Case type must not exceed 50 characters")
    private String caseType;

    private Long clientId;

    @Size(max = 200, message = "Opponent name must not exceed 200 characters")
    private String opponentName;

    @Size(max = 100, message = "Court name must not exceed 100 characters")
    private String courtName;

    @Size(max = 100, message = "Judge name must not exceed 100 characters")
    private String judgeName;

    @Past(message = "Filing date must be in the past")
    private LocalDate filingDate;

    @Future(message = "Next hearing date must be in the future")
    private LocalDate nextHearingDate;

    @Size(max = 500, message = "Case description must not exceed 500 characters")
    private String caseDescription;

    @NotNull(message = "Case status is required")
    private Case.CaseStatus caseStatus;

    @Size(max = 100, message = "Assigned advocate must not exceed 100 characters")
    private String assignedAdvocate;

    // Getters and Setters
    public Long getId() { return id; }

    public void setId(Long id) { this.id = id; }

    public String getCaseNumber() { return caseNumber; }

    public void setCaseNumber(String caseNumber) { this.caseNumber = caseNumber; }

    public String getCaseTitle() { return caseTitle; }

    public void setCaseTitle(String caseTitle) { this.caseTitle = caseTitle; }

    public String getCaseType() { return caseType; }

    public void setCaseType(String caseType) { this.caseType = caseType; }

    public Long getClientId() { return clientId; }

    public void setClientId(Long clientId) { this.clientId = clientId; }

    public String getOpponentName() { return opponentName; }

    public void setOpponentName(String opponentName) { this.opponentName = opponentName; }

    public String getCourtName() { return courtName; }

    public void setCourtName(String courtName) { this.courtName = courtName; }

    public String getJudgeName() { return judgeName; }

    public void setJudgeName(String judgeName) { this.judgeName = judgeName; }

    public LocalDate getFilingDate() { return filingDate; }

    public void setFilingDate(LocalDate filingDate) { this.filingDate = filingDate; }

    public LocalDate getNextHearingDate() { return nextHearingDate; }

    public void setNextHearingDate(LocalDate nextHearingDate) { this.nextHearingDate = nextHearingDate; }

    public String getCaseDescription() { return caseDescription; }

    public void setCaseDescription(String caseDescription) { this.caseDescription = caseDescription; }

    public Case.CaseStatus getCaseStatus() { return caseStatus; }

    public void setCaseStatus(Case.CaseStatus caseStatus) { this.caseStatus = caseStatus; }

    public String getAssignedAdvocate() { return assignedAdvocate; }

    public void setAssignedAdvocate(String assignedAdvocate) { this.assignedAdvocate = assignedAdvocate; }
}