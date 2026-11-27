package com.pathology.repository;

import com.pathology.entity.TestResult;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TestResultRepository extends JpaRepository<TestResult, Long> {

    Optional<TestResult> findByOrderId(Long orderId);

    List<TestResult> findAllByOrderByCompletedAtDesc();
}
