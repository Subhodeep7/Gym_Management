package com.gym.controller;

import com.gym.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import com.gym.entity.*;
import java.time.*;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired private MemberRepository memberRepo;
    @Autowired private TrainerRepository trainerRepo;
    @Autowired private MemberSubscriptionRepository subRepo;
    @Autowired private PaymentRepository paymentRepo;
    @Autowired private AttendanceRepository attendanceRepo;

    @GetMapping("/stats")
    public Map<String, Object> stats() {
        LocalDate now = LocalDate.now();
        LocalDateTime startOfMonth = now.withDayOfMonth(1).atStartOfDay();
        LocalDateTime startOfDay = now.atStartOfDay();
        LocalDateTime endOfDay = startOfDay.plusDays(1);

        long totalMembers = memberRepo.count();
        long activeMembers = memberRepo.countByStatus(Member.Status.ACTIVE);
        long totalTrainers = trainerRepo.count();
        long activeTrainers = trainerRepo.findByStatus(Trainer.Status.ACTIVE).size();
        long activeSubscriptions = subRepo.countByStatus(MemberSubscription.Status.ACTIVE);
        var totalRevenue = paymentRepo.getTotalRevenue();
        var monthlyRevenue = paymentRepo.getRevenueBetween(startOfMonth, LocalDateTime.now());
        long todayAttendance = attendanceRepo.countTodayAttendance(startOfDay, endOfDay);
        long newMembersThisMonth = memberRepo.countByJoinDateBetween(now.withDayOfMonth(1), now.plusDays(1));

        return Map.of(
            "totalMembers", totalMembers,
            "activeMembers", activeMembers,
            "totalTrainers", totalTrainers,
            "activeTrainers", activeTrainers,
            "activeSubscriptions", activeSubscriptions,
            "totalRevenue", totalRevenue != null ? totalRevenue : 0,
            "monthlyRevenue", monthlyRevenue != null ? monthlyRevenue : 0,
            "todayAttendance", todayAttendance,
            "newMembersThisMonth", newMembersThisMonth
        );
    }
}
