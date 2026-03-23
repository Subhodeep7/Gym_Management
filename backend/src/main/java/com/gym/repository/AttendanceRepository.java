package com.gym.repository;

import com.gym.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    List<Attendance> findByMemberId(Long memberId);

    @Query("SELECT a FROM Attendance a WHERE a.checkIn >= :start AND a.checkIn < :end ORDER BY a.checkIn DESC")
    List<Attendance> findTodayAttendance(LocalDateTime start, LocalDateTime end);

    @Query("SELECT COUNT(DISTINCT a.member.id) FROM Attendance a WHERE a.checkIn >= :start AND a.checkIn < :end")
    long countTodayAttendance(LocalDateTime start, LocalDateTime end);

    Optional<Attendance> findTopByMemberIdAndCheckOutIsNullOrderByCheckInDesc(Long memberId);
}
