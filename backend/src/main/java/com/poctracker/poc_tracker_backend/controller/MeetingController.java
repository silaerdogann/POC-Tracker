package com.poctracker.poc_tracker_backend.controller;

import com.poctracker.poc_tracker_backend.entity.Meeting;
import com.poctracker.poc_tracker_backend.repository.MeetingRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/meetings")
public class MeetingController {

    private final MeetingRepository meetingRepository;

    public MeetingController(MeetingRepository meetingRepository) {
        this.meetingRepository = meetingRepository;
    }

    @GetMapping
    public List<Meeting> getAllMeetings() {
        return meetingRepository.findAll();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public Meeting createMeeting(@Valid @RequestBody Meeting meeting) {
        return meetingRepository.save(meeting);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<Meeting> updateMeeting(@PathVariable Long id, @Valid @RequestBody Meeting updated) {
        Optional<Meeting> existing = meetingRepository.findById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Meeting meeting = existing.get();
        meeting.setMeetingDate(updated.getMeetingDate());
        meeting.setNotes(updated.getNotes());
        meeting.setRequirements(updated.getRequirements());
        meeting.setStatus(updated.getStatus());

        return ResponseEntity.ok(meetingRepository.save(meeting));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMeeting(@PathVariable Long id) {
        if (!meetingRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        meetingRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
