package com.feedbackloop.repository;

import com.feedbackloop.entity.UserTenant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserTenantRepository extends JpaRepository<UserTenant, String> {
    Optional<UserTenant> findByUserIdAndTenantId(String userId, String tenantId);
    List<UserTenant> findByTenantId(String tenantId);
    List<UserTenant> findByUserId(String userId);
}
