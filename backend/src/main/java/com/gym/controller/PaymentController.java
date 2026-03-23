package com.gym.controller;

import com.gym.entity.Payment;
import com.gym.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    @Autowired private PaymentRepository repo;

    @GetMapping
    public List<Payment> getAll(@RequestParam(required = false) Long memberId) {
        if (memberId != null) return repo.findByMemberId(memberId);
        return repo.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Payment> getById(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Payment create(@RequestBody Payment payment) {
        if (payment.getPaymentDate() == null) payment.setPaymentDate(LocalDateTime.now());
        return repo.save(payment);
    }

    @GetMapping("/revenue-summary")
    public Map<String, Object> revenueSummary() {
        LocalDateTime startOfMonth = LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
        return Map.of(
            "totalRevenue", repo.getTotalRevenue(),
            "monthlyRevenue", repo.getRevenueBetween(startOfMonth, LocalDateTime.now()),
            "recentPayments", repo.findTop10ByOrderByPaymentDateDesc()
        );
    }
}
