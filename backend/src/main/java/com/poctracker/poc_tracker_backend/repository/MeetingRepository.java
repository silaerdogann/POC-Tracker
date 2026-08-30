package com.poctracker.poc_tracker_backend.repository;

import com.poctracker.poc_tracker_backend.entity.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MeetingRepository extends JpaRepository<Meeting, Long> {
}
