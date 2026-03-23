package com.gym.controller;

import com.gym.entity.MemberSubscription;
import com.gym.repository.MemberRepository;
import com.gym.repository.MemberSubscriptionRepository;
import com.gym.repository.SubscriptionPlanRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {

    @Autowired private MemberSubscriptionRepository repo;
    @Autowired private MemberRepository memberRepo;
    @Autowired private SubscriptionPlanRepository planRepo;

    @GetMapping
    public List<MemberSubscription> getAll(@RequestParam(required = false) Long memberId) {
        if (memberId != null) return repo.findByMemberId(memberId);
        return repo.findAll();
    }

    @PostMapping
    public ResponseEntity<?> enroll(@RequestBody Map<String, Object> body) {
        Long memberId = Long.valueOf(body.get("memberId").toString());
        Long planId = Long.valueOf(body.get("planId").toString());

        var member = memberRepo.findById(memberId).orElse(null);
        var plan = planRepo.findById(planId).orElse(null);
        if (member == null || plan == null) return ResponseEntity.badRequest().body("Member or Plan not found");

        MemberSubscription sub = new MemberSubscription();
        sub.setMember(member);
        sub.setPlan(plan);
        sub.setStartDate(LocalDate.now());
        sub.setEndDate(LocalDate.now().plusDays(plan.getDurationDays()));
        sub.setStatus(MemberSubscription.Status.ACTIVE);
        return ResponseEntity.ok(repo.save(sub));
    }

    @PutMapping("/{id}")
    public ResponseEntity<MemberSubscription> update(@PathVariable Long id, @RequestBody MemberSubscription updated) {
        return repo.findById(id).map(s -> { updated.setId(id); return ResponseEntity.ok(repo.save(updated)); })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/expiring-soon")
    public List<MemberSubscription> expiringSoon() {
        LocalDate now = LocalDate.now();
        return repo.findExpiringSoon(now, now.plusDays(7));
    }
}
