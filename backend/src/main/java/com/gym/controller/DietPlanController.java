package com.gym.controller;

import com.gym.entity.DietPlan;
import com.gym.repository.DietPlanRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/diet-plans")
public class DietPlanController {

    @Autowired private DietPlanRepository repo;

    @GetMapping
    public List<DietPlan> getAll() { return repo.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<DietPlan> getById(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public DietPlan create(@RequestBody DietPlan plan) {
        if (plan.getMeals() != null) plan.getMeals().forEach(m -> m.setDietPlan(plan));
        return repo.save(plan);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DietPlan> update(@PathVariable Long id, @RequestBody DietPlan updated) {
        return repo.findById(id).map(p -> {
            updated.setId(id);
            if (updated.getMeals() != null) updated.getMeals().forEach(m -> m.setDietPlan(updated));
            return ResponseEntity.ok(repo.save(updated));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
