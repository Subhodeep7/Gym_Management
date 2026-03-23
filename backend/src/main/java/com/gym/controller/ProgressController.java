package com.gym.controller;

import com.gym.entity.MemberProgress;
import com.gym.repository.MemberProgressRepository;
import com.gym.repository.MemberRepository;
import com.gym.repository.TrainerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    @Autowired private MemberProgressRepository repo;
    @Autowired private MemberRepository memberRepo;
    @Autowired private TrainerRepository trainerRepo;

    @GetMapping("/{memberId}")
    public List<MemberProgress> getByMember(@PathVariable Long memberId) {
        return repo.findByMemberIdOrderByRecordDateDesc(memberId);
    }

    @PostMapping("/{memberId}")
    public ResponseEntity<?> create(@PathVariable Long memberId, @RequestBody MemberProgress progress) {
        return memberRepo.findById(memberId).map(member -> {
            progress.setMember(member);
            if (progress.getRecordDate() == null) progress.setRecordDate(LocalDate.now());
            return ResponseEntity.ok(repo.save(progress));
        }).orElse(ResponseEntity.notFound().build());
    }
}
