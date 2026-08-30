package com.poctracker.poc_tracker_backend.repository;

import com.poctracker.poc_tracker_backend.entity.PocNote;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PocNoteRepository extends JpaRepository<PocNote, Long> {
}
