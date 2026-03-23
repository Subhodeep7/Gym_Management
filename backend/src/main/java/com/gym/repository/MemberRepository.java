package com.gym.repository;

import com.gym.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface MemberRepository extends JpaRepository<Member, Long> {
    List<Member> findByStatus(Member.Status status);
    List<Member> findByNameContainingIgnoreCase(String name);
    long countByStatus(Member.Status status);
    long countByJoinDateBetween(LocalDate start, LocalDate end);
}
