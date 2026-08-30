package com.poctracker.poc_tracker_backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

@Entity
@Table(name = "success_criteria")
public class SuccessCriterion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "poc_id", nullable = false)
    @NotNull(message = "Kriter bir POC'a bağlı olmalıdır")
    private Poc poc;

    @NotBlank(message = "Kriter açıklaması boş olamaz")
    @Column(nullable = false)
    private String description;

    @Column(nullable = false)
    private boolean done = false;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Poc getPoc() { return poc; }
    public void setPoc(Poc poc) { this.poc = poc; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public boolean isDone() { return done; }
    public void setDone(boolean done) { this.done = done; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}

