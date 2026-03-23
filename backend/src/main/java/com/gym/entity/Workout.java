package com.gym.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "workouts")
public class Workout {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Enumerated(EnumType.STRING)
    private Category category;

    private String muscleGroup;
    private Integer sets;
    private Integer reps;
    private Integer durationMin;
    private Integer caloriesBurn;

    @Enumerated(EnumType.STRING)
    private Difficulty difficulty;

    @Column(columnDefinition = "TEXT")
    private String description;

    public enum Category { CARDIO, STRENGTH, FLEXIBILITY, HIIT, YOGA }
    public enum Difficulty { BEGINNER, INTERMEDIATE, ADVANCED }
}
