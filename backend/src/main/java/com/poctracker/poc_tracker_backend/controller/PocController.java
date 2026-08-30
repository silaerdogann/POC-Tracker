package com.poctracker.poc_tracker_backend.controller;

import com.poctracker.poc_tracker_backend.entity.Poc;
import com.poctracker.poc_tracker_backend.repository.PocRepository;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.util.Optional;
import org.springframework.security.access.prepost.PreAuthorize;

import java.util.List;

@RestController
@RequestMapping("/api/pocs")
@CrossOrigin(origins = "http://localhost:5173")
public class PocController {

    private final PocRepository pocRepository;

    public PocController(PocRepository pocRepository) {
        this.pocRepository = pocRepository;
    }

    @GetMapping
    public List<Poc> getAllPocs() {
        return pocRepository.findAll();
    }
    // GET http://localhost:8080/api/pocs/5
    @GetMapping("/{id}")
    public ResponseEntity<Poc> getPocById(@PathVariable Long id) {
        Optional<Poc> poc = pocRepository.findById(id);
        return poc.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public Poc createPoc(@Valid @RequestBody Poc poc) {
        return pocRepository.save(poc);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<Poc> updatePoc(@PathVariable Long id, @Valid @RequestBody Poc updated) {
        Optional<Poc> existing = pocRepository.findById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Poc poc = existing.get();
        poc.setCustomer(updated.getCustomer());
        poc.setProductCode(updated.getProductCode());
        poc.setTitle(updated.getTitle());
        poc.setStartDate(updated.getStartDate());
        poc.setEndDate(updated.getEndDate());
        poc.setStatus(updated.getStatus());
        poc.setOwners(updated.getOwners());

        return ResponseEntity.ok(pocRepository.save(poc));
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePoc(@PathVariable Long id) {
        if (!pocRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        pocRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}

