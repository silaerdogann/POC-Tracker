package com.poctracker.poc_tracker_backend.repository;

import com.poctracker.poc_tracker_backend.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
}
