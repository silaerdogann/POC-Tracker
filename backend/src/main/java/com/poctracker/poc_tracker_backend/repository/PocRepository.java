package com.poctracker.poc_tracker_backend.repository;


import com.poctracker.poc_tracker_backend.entity.Poc;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PocRepository extends JpaRepository<Poc, Long> {
}
