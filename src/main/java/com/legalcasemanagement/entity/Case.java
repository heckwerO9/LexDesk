package com.legalcasemanagement.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "cases")
public class Case {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "case_number", nullable = false, length = 20, unique = true)
    @NotBlank(message = "Case number is required")
    @Size(max = 20, message = "Case number must not exceed 20 characters")
    private String caseNumber;

    @Column(name = "case_title", nullable = false, length = 200)
    @NotBlank(message = "Case title is required")
    @Size(max = 200, message = "Case title must not exceed 200 characters")
    private String caseTitle;

    @Column(name = "case_type", length = 50)
    private String caseType;

    @ManyToOne
    @JoinColumn(name = "client_id", nullable = false)
    private Client client;

    @Column(name = "opponent_name", length = 200)
    @Size(max = 200, message = "Opponent name must not exceed 200 characters")
    private String opponentName;

    @Column(name = "court_name", length = 100)
    @Size(max = 100, message = "Court name must not exceed 100 characters")
    private String courtName;

    @Column(name = "judge_name", length = 100)
    @Size(max = 100, message = "Judge name must not exceed 100 characters")
    private String judgeName;

    @Column(name = "filing_date")
    @Past(message = "Filing date must be in the past")
    private LocalDate filingDate;

    @Column(name = "next_hearing_date")
    @Future(message = "Next hearing date must be in the future")
    private LocalDate nextHearingDate;

    @Column(name = "case_description", columnDefinition = "TEXT")
    private String caseDescription;

    @Column(name = "case_status", nullable = false)
    @Enumerated(EnumType.STRING)
    private CaseStatus caseStatus;

    @Column(name = "assigned_advocate", length = 100)
    private String assignedAdvocate;

    @OneToMany(mappedBy = "legalCase")
    private Set<Hearing> hearings = new HashSet<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum CaseStatus {
        PENDING, ACTIVE, HEARING, CLOSED, DISMISSED
    }

    // Getters and Setters
    public Long getId() { return id; }

    public void setId(Long id) { this.id = id; }

    public String getCaseNumber() { return caseNumber; }

    public void setCaseNumber(String caseNumber) { this.caseNumber = caseNumber; }

    public String getCaseTitle() { return caseTitle; }

    public void setCaseTitle(String caseTitle) { this.caseTitle = caseTitle; }

    public String getCaseType() { return caseType; }

    public void setCaseType(String caseType) { this.caseType = caseType; }

    public Client getClient() { return client; }

    public void setClient(Client client) { this.client = client; }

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

    public CaseStatus getCaseStatus() { return caseStatus; }

    public void setCaseStatus(CaseStatus caseStatus) { this.caseStatus = caseStatus; }

    public String getAssignedAdvocate() { return assignedAdvocate; }

    public void setAssignedAdvocate(String assignedAdvocate) { this.assignedAdvocate = assignedAdvocate; }

    public Set<Hearing> getHearings() { return hearings; }

    public void setHearings(Set<Hearing> hearings) { this.hearings = hearings; }

    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    // Constructors
    public Case() {
        this.createdAt = LocalDateTime.now();
        if (this.caseNumber == null) {
            this.caseNumber = generateCaseNumber();
        }
    }

    public Case(String caseTitle, Client client, CaseStatus caseStatus, String assignedAdvocate) {
        this();
        this.caseTitle = caseTitle;
        this.client = client;
        this.caseStatus = caseStatus;
        this.assignedAdvocate = assignedAdvocate;
    }

    // Generate unique case number
    private String generateCaseNumber() {
        return "LCM-" + System.currentTimeMillis();
    }

    @Override
    public String toString() {
        return "Case{" +
                "id=" + id +
                ", caseNumber='" + caseNumber + '\'' +
                ", caseTitle='" + caseTitle + '\'' +
                ", caseStatus=" + caseStatus +
                '}';
    }
}