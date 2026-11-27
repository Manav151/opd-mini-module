package com.pathology.repository;

import com.pathology.entity.LabTest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LabTestRepository extends JpaRepository<LabTest, Long> {

    boolean existsByCodeIgnoreCase(String code);

    List<LabTest> findAllByOrderByCreatedAtDesc();

    List<LabTest> findByNameContainingIgnoreCaseOrderByCreatedAtDesc(String name);
}
