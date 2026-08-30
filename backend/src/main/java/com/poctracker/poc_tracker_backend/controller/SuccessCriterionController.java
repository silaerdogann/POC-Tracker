package com.poctracker.poc_tracker_backend.controller;

import com.poctracker.poc_tracker_backend.entity.SuccessCriterion;
import com.poctracker.poc_tracker_backend.repository.SuccessCriterionRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/criteria")
public class SuccessCriterionController {

    private final SuccessCriterionRepository criterionRepository;

    public SuccessCriterionController(SuccessCriterionRepository criterionRepository) {
        this.criterionRepository = criterionRepository;
    }

    // Herkes görüntüleyebilir (USER dahil) — sadece yazma işlemleri ADMIN'e kapalı
    @GetMapping
    public List<SuccessCriterion> getAll() {
        return criterionRepository.findAll();
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public SuccessCriterion create(@Valid @RequestBody SuccessCriterion criterion) {
        return criterionRepository.save(criterion);
    }

    // Sadece "done" (tik) durumunu değiştirmek için hafif bir güncelleme
    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<SuccessCriterion> update(@PathVariable Long id, @RequestBody SuccessCriterion updated) {
        Optional<SuccessCriterion> existing = criterionRepository.findById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        SuccessCriterion criterion = existing.get();
        criterion.setDescription(updated.getDescription());
        criterion.setDone(updated.isDone());
        return ResponseEntity.ok(criterionRepository.save(criterion));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!criterionRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        criterionRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
