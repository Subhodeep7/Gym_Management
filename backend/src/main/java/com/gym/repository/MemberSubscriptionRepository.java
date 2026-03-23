package com.gym.repository;

import com.gym.entity.MemberSubscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.time.LocalDate;
import java.util.List;

public interface MemberSubscriptionRepository extends JpaRepository<MemberSubscription, Long> {
    List<MemberSubscription> findByMemberId(Long memberId);
    List<MemberSubscription> findByStatus(MemberSubscription.Status status);
    long countByStatus(MemberSubscription.Status status);

    @Query("SELECT ms FROM MemberSubscription ms WHERE ms.status = 'ACTIVE' AND ms.endDate BETWEEN :start AND :end")
    List<MemberSubscription> findExpiringSoon(LocalDate start, LocalDate end);
}
