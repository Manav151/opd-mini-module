package com.pathology.service;

import com.pathology.dto.TestOrderRequest;
import com.pathology.entity.LabTest;
import com.pathology.entity.OrderStatus;
import com.pathology.entity.TestOrder;
import com.pathology.repository.LabTestRepository;
import com.pathology.repository.TestOrderRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
public class TestOrderService {

    private final TestOrderRepository testOrderRepository;
    private final LabTestRepository labTestRepository;

    public TestOrderService(TestOrderRepository testOrderRepository, LabTestRepository labTestRepository) {
        this.testOrderRepository = testOrderRepository;
        this.labTestRepository = labTestRepository;
    }

    @Transactional
    public TestOrder createOrder(TestOrderRequest request) {
        LabTest test = labTestRepository.findById(request.testId())
                .orElseThrow(() -> new EntityNotFoundException("Lab test not found with id: " + request.testId()));

        TestOrder order = new TestOrder();
        order.setOrderNumber("TMP-" + UUID.randomUUID().toString().substring(0, 12));
        order.setPatientName(request.patientName().trim());
        order.setPhone(request.phone().trim());
        order.setTest(test);
        order.setOrderDate(request.orderDate());
        order.setStatus(OrderStatus.PENDING);

        TestOrder saved = testOrderRepository.save(order);
        String datePart = request.orderDate().format(DateTimeFormatter.BASIC_ISO_DATE);
        saved.setOrderNumber(String.format("ORD-%s-%04d", datePart, saved.getId()));
        return testOrderRepository.save(saved);
    }

    public List<TestOrder> getTodaysOrders() {
        return testOrderRepository.findByOrderDateOrderByCreatedAtDesc(LocalDate.now());
    }

    public List<TestOrder> getAllOrders() {
        return testOrderRepository.findAllByOrderByCreatedAtDesc();
    }
}
