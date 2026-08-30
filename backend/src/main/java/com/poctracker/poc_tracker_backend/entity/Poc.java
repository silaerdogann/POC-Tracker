package com.poctracker.poc_tracker_backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "pocs")
public class Poc {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Bir POC her zaman bir müşteriye ait olmalı (Many POC -> One Customer)
    @ManyToOne
    @JoinColumn(name = "customer_id", nullable = false)
    @NotNull(message = "Müşteri seçilmelidir")
    private Customer customer;

    @Enumerated(EnumType.STRING)
    private ProductCode productCode;
    @ManyToOne
    @JoinColumn(name = "product_id")
    private Product product;

    @NotBlank(message = "Başlık boş olamaz")
    @Column(nullable = false)
    private String title;

    @NotNull(message = "Başlangıç tarihi zorunludur")
    private LocalDate startDate;

    @NotNull(message = "Bitiş tarihi zorunludur")
    private LocalDate endDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PocStatus status;

    // Bir POC'un birden fazla sorumlusu olabilir -> ayrı bir tabloda tutulur
    @ElementCollection
    @CollectionTable(name = "poc_owners", joinColumns = @JoinColumn(name = "poc_id"))
    @Column(name = "owner_name")
    private List<String> owners;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    // ---- Getter & Setter'lar ----

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer customer) { this.customer = customer; }

    public ProductCode getProductCode() { return productCode; }
    public void setProductCode(ProductCode productCode) { this.productCode = productCode; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public LocalDate getStartDate() { return startDate; }
    public void setStartDate(LocalDate startDate) { this.startDate = startDate; }

    public LocalDate getEndDate() { return endDate; }
    public void setEndDate(LocalDate endDate) { this.endDate = endDate; }

    public PocStatus getStatus() { return status; }
    public void setStatus(PocStatus status) { this.status = status; }

    public List<String> getOwners() { return owners; }
    public void setOwners(List<String> owners) { this.owners = owners; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
}
