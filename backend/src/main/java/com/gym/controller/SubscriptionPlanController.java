package com.gym.controller;

import com.gym.entity.SubscriptionPlan;
import com.gym.repository.SubscriptionPlanRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/subscription-plans")
public class SubscriptionPlanController {

    @Autowired private SubscriptionPlanRepository repo;

    @GetMapping
    public List<SubscriptionPlan> getAll() { return repo.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<SubscriptionPlan> getById(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public SubscriptionPlan create(@RequestBody SubscriptionPlan plan) { return repo.save(plan); }

    @PutMapping("/{id}")
    public ResponseEntity<SubscriptionPlan> update(@PathVariable Long id, @RequestBody SubscriptionPlan updated) {
        return repo.findById(id).map(p -> { updated.setId(id); return ResponseEntity.ok(repo.save(updated)); })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
