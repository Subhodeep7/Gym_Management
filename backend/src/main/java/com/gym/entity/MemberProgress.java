package com.gym.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Data
@Entity
@Table(name = "member_progress")
public class MemberProgress {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "member_id")
    private Member member;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "recorded_by")
    private Trainer recordedBy;

    private LocalDate recordDate;
    private Double weightKg;
    private Double bodyFatPct;
    private Double bmi;
    private Double chestCm;
    private Double waistCm;
    private Double hipsCm;

    @PrePersist
    @PreUpdate
    public void calculateBmi() {
        if (member != null && member.getHeightCm() != null && weightKg != null) {
            double heightM = member.getHeightCm() / 100.0;
            this.bmi = Math.round((weightKg / (heightM * heightM)) * 10.0) / 10.0;
        }
    }
}
