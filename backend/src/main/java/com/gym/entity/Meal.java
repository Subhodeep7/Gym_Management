package com.gym.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "meals")
public class Meal {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "diet_plan_id")
    @JsonIgnore
    private DietPlan dietPlan;

    @Enumerated(EnumType.STRING)
    private MealType mealType;

    @Column(columnDefinition = "TEXT")
    private String foodItems;

    private Integer calories;
    private Double proteinG;
    private Double carbsG;
    private Double fatsG;

    public enum MealType { BREAKFAST, LUNCH, DINNER, PRE_WORKOUT, POST_WORKOUT, SNACK }
}
