package com.poctracker.poc_tracker_backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

@Entity
@Table(name = "poc_notes")
public class PocNote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "poc_id", nullable = false)
    @NotNull(message = "Not bir POC'a bağlı olmalıdır")
    private Poc poc;

    @NotBlank(message = "Yazar boş olamaz")
    private String author;

    @NotBlank(message = "Not içeriği boş olamaz")
    @Column(columnDefinition = "TEXT")
    private String content;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    // ---- Getter & Setter'lar ----

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Poc getPoc() { return poc; }
    public void setPoc(Poc poc) { this.poc = poc; }

    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
