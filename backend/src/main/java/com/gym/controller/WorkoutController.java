package com.gym.controller;

import com.gym.entity.Workout;
import com.gym.repository.WorkoutRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/workouts")
public class WorkoutController {

    @Autowired private WorkoutRepository repo;

    @GetMapping
    public List<Workout> getAll(@RequestParam(required = false) String category) {
        if (category != null && !category.isEmpty())
            return repo.findByCategory(Workout.Category.valueOf(category));
        return repo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Workout> getById(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Workout create(@RequestBody Workout w) { return repo.save(w); }

    @PutMapping("/{id}")
    public ResponseEntity<Workout> update(@PathVariable Long id, @RequestBody Workout updated) {
        return repo.findById(id).map(w -> { updated.setId(id); return ResponseEntity.ok(repo.save(updated)); })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
