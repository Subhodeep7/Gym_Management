package com.gym.controller;

import com.gym.entity.Attendance;
import com.gym.repository.AttendanceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    @Autowired private AttendanceRepository repo;

    @GetMapping
    public List<Attendance> getAll(@RequestParam(required = false) Long memberId) {
        if (memberId != null) return repo.findByMemberId(memberId);
        return repo.findAll();
    }

    @GetMapping("/today")
    public List<Attendance> today() {
        LocalDateTime start = LocalDate.now().atStartOfDay();
        LocalDateTime end = start.plusDays(1);
        return repo.findTodayAttendance(start, end);
    }
}
