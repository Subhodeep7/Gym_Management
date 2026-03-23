package com.gym.repository;

import com.gym.entity.Trainer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TrainerRepository extends JpaRepository<Trainer, Long> {
    List<Trainer> findByStatus(Trainer.Status status);
    List<Trainer> findByNameContainingIgnoreCase(String name);
}
