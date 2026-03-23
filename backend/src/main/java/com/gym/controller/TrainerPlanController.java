package com.gym.controller;

import com.gym.entity.TrainerPlan;
import com.gym.repository.TrainerPlanRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/trainer-plans")
public class TrainerPlanController {

    @Autowired private TrainerPlanRepository repo;

    @GetMapping
    public List<TrainerPlan> getAll(
            @RequestParam(required = false) Long trainerId,
            @RequestParam(required = false) Long memberId) {
        if (trainerId != null) return repo.findByTrainerId(trainerId);
        if (memberId != null) return repo.findByMemberId(memberId);
        return repo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<TrainerPlan> getById(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public TrainerPlan create(@RequestBody TrainerPlan plan) {
        if (plan.getSchedules() != null) plan.getSchedules().forEach(s -> s.setTrainerPlan(plan));
        return repo.save(plan);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TrainerPlan> update(@PathVariable Long id, @RequestBody TrainerPlan updated) {
        return repo.findById(id).map(p -> {
            updated.setId(id);
            if (updated.getSchedules() != null) updated.getSchedules().forEach(s -> s.setTrainerPlan(updated));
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
