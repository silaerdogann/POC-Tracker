package com.poctracker.poc_tracker_backend.repository;

import com.poctracker.poc_tracker_backend.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
}
