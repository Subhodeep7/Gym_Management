package com.gym.repository;

import com.gym.entity.MemberProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MemberProgressRepository extends JpaRepository<MemberProgress, Long> {
    List<MemberProgress> findByMemberIdOrderByRecordDateDesc(Long memberId);
}
