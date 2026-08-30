package com.poctracker.poc_tracker_backend.repository;

import com.poctracker.poc_tracker_backend.entity.PocTask;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PocTaskRepository extends JpaRepository<PocTask, Long> {
}
