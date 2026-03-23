package com.gym.controller;

import com.gym.entity.Attendance;
import com.gym.entity.Member;
import com.gym.repository.AttendanceRepository;
import com.gym.repository.MemberRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/members")
public class MemberController {

    @Autowired private MemberRepository repo;
    @Autowired private AttendanceRepository attendanceRepo;

    @GetMapping
    public List<Member> getAll(@RequestParam(required = false) String search,
                               @RequestParam(required = false) String status) {
        if (search != null && !search.isEmpty()) return repo.findByNameContainingIgnoreCase(search);
        if (status != null && !status.isEmpty()) return repo.findByStatus(Member.Status.valueOf(status));
        return repo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Member> getById(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Member create(@RequestBody Member member) {
        if (member.getJoinDate() == null) member.setJoinDate(java.time.LocalDate.now());
        return repo.save(member);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Member> update(@PathVariable Long id, @RequestBody Member updated) {
        return repo.findById(id).map(m -> {
            updated.setId(id);
            return ResponseEntity.ok(repo.save(updated));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/checkin")
    public ResponseEntity<?> checkIn(@PathVariable Long id) {
        return repo.findById(id).map(member -> {
            Attendance att = new Attendance();
            att.setMember(member);
            att.setCheckIn(LocalDateTime.now());
            return ResponseEntity.ok(attendanceRepo.save(att));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/checkout")
    public ResponseEntity<?> checkOut(@PathVariable Long id) {
        return attendanceRepo.findTopByMemberIdAndCheckOutIsNullOrderByCheckInDesc(id)
                .map(att -> {
                    att.setCheckOut(LocalDateTime.now());
                    return ResponseEntity.ok((Object) attendanceRepo.save(att));
                }).orElse(ResponseEntity.badRequest().body(Map.of("error", "No active check-in found")));
    }
}
