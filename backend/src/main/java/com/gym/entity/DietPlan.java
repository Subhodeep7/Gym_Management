package com.gym.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.util.List;

@Data
@Entity
@Table(name = "diet_plans")
public class DietPlan {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Enumerated(EnumType.STRING)
    private Goal goal;

    private Integer totalCalories;
    private Double proteinG;
    private Double carbsG;
    private Double fatsG;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "created_by")
    private Trainer createdBy;

    @OneToMany(mappedBy = "dietPlan", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    private List<Meal> meals;

    public enum Goal { WEIGHT_LOSS, MUSCLE_GAIN, MAINTENANCE, ENDURANCE }
}
