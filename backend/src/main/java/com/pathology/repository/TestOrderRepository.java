package com.pathology.repository;

import com.pathology.entity.TestOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface TestOrderRepository extends JpaRepository<TestOrder, Long> {

    List<TestOrder> findByOrderDateOrderByCreatedAtDesc(LocalDate orderDate);

    List<TestOrder> findAllByOrderByCreatedAtDesc();
}
