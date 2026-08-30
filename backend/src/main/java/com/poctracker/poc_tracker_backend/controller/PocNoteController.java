package com.poctracker.poc_tracker_backend.controller;

import com.poctracker.poc_tracker_backend.entity.PocNote;
import com.poctracker.poc_tracker_backend.repository.PocNoteRepository;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@RestController
@RequestMapping("/api/notes")
@CrossOrigin(origins = "http://localhost:5173")
public class PocNoteController {

    private final PocNoteRepository pocNoteRepository;

    public PocNoteController(PocNoteRepository pocNoteRepository) {
        this.pocNoteRepository = pocNoteRepository;
    }

    @GetMapping
    public List<PocNote> getAllNotes() {
        return pocNoteRepository.findAll();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public PocNote createNote(@Valid @RequestBody PocNote note) {
        return pocNoteRepository.save(note);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNote(@PathVariable Long id) {
        if (!pocNoteRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        pocNoteRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

}
