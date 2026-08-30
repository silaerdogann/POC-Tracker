package com.poctracker.poc_tracker_backend.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;

// NOT: Bu, POC'lardaki mevcut "productCode" enum'ından BAĞIMSIZ, ayrı bir
// yönetim tablosudur. Mevcut POC verilerine dokunmamak için bilinçli olarak
// ayrı tutuldu. "code" alanı, istersen ileride enum değerleriyle eşleştirme
// yapmak için kullanılabilir ama şimdilik sadece görüntüleme/yönetim amaçlı.
@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Ürün kodu boş olamaz")
    @Column(nullable = false, unique = true)
    private String code;

    @NotBlank(message = "Ürün adı boş olamaz")
    @Column(nullable = false)
    private String name;

    private String description;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}

