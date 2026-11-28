package com.legalcasemanagement.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "hearings")
public class Hearing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "case_id", nullable = false)
    private Case legalCase;

    @Column(name = "hearing_date", nullable = false)
    @NotNull(message = "Hearing date is required")
    @Future(message = "Hearing date must be in the future")
    private LocalDate hearingDate;

    @Column(name = "hearing_time")
    @Pattern(regexp = "^([01]\\d|2[0-3]):([0-5]\\d)$", message = "Time must be in HH:mm format")
    private String hearingTime;

    @Column(name = "court_room", length = 20)
    @Size(max = 20, message = "Court room must not exceed 20 characters")
    private String courtRoom;

    @Column(name = "judge", length = 100)
    @Size(max = 100, message = "Judge name must not exceed 100 characters")
    private String judge;

    @Column(name = "hearing_purpose", length = 200)
    @Size(max = 200, message = "Hearing purpose must not exceed 200 characters")
    private String hearingPurpose;

    @Column(name = "hearing_notes", columnDefinition = "TEXT")
    private String hearingNotes;

    @Column(name = "hearing_outcome", columnDefinition = "TEXT")
    private String hearingOutcome;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Getters and Setters
    public Long getId() { return id; }

    public void setId(Long id) { this.id = id; }

    public Case getLegalCase() { return legalCase; }

    public void setLegalCase(Case legalCase) { this.legalCase = legalCase; }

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

    public LocalDateTime getCreatedAt() { return createdAt; }

    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    // Constructors
    public Hearing() {
        this.createdAt = LocalDateTime.now();
    }

    public Hearing(Case legalCase, LocalDate hearingDate, String hearingTime, String judge) {
        this();
        this.legalCase = legalCase;
        this.hearingDate = hearingDate;
        this.hearingTime = hearingTime;
        this.judge = judge;
    }
}