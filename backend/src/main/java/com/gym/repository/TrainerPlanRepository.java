package com.gym.repository;

import com.gym.entity.TrainerPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TrainerPlanRepository extends JpaRepository<TrainerPlan, Long> {
    List<TrainerPlan> findByTrainerId(Long trainerId);
    List<TrainerPlan> findByMemberId(Long memberId);
}
