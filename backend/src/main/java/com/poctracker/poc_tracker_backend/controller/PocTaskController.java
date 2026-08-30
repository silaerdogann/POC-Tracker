package com.poctracker.poc_tracker_backend.controller;

import com.poctracker.poc_tracker_backend.entity.PocTask;
import com.poctracker.poc_tracker_backend.repository.PocTaskRepository;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.util.Optional;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "http://localhost:5173")
public class PocTaskController {

    private final PocTaskRepository pocTaskRepository;

    public PocTaskController(PocTaskRepository pocTaskRepository) {
        this.pocTaskRepository = pocTaskRepository;
    }

    @GetMapping
    public List<PocTask> getAllTasks() {
        return pocTaskRepository.findAll();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public PocTask createTask(@Valid @RequestBody PocTask task) {
        return pocTaskRepository.save(task);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<PocTask> updateTask(@PathVariable Long id, @Valid @RequestBody PocTask updated) {
        Optional<PocTask> existing = pocTaskRepository.findById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        PocTask task = existing.get();
        task.setTitle(updated.getTitle());
        task.setAssignee(updated.getAssignee());
        task.setDueDate(updated.getDueDate());
        task.setStatus(updated.getStatus());

        return ResponseEntity.ok(pocTaskRepository.save(task));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        if (!pocTaskRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        pocTaskRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
