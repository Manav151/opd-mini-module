package com.pathology.service;

import com.pathology.dto.TestResultRequest;
import com.pathology.entity.OrderStatus;
import com.pathology.entity.TestOrder;
import com.pathology.entity.TestResult;
import com.pathology.repository.TestOrderRepository;
import com.pathology.repository.TestResultRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TestResultService {

    private final TestResultRepository testResultRepository;
    private final TestOrderRepository testOrderRepository;

    public TestResultService(TestResultRepository testResultRepository, TestOrderRepository testOrderRepository) {
        this.testResultRepository = testResultRepository;
        this.testOrderRepository = testOrderRepository;
    }

    @Transactional
    public TestResult enterResult(TestResultRequest request) {
        TestOrder order = testOrderRepository.findById(request.orderId())
                .orElseThrow(() -> new EntityNotFoundException("Order not found with id: " + request.orderId()));

        if (order.getStatus() == OrderStatus.COMPLETED
                || testResultRepository.findByOrderId(order.getId()).isPresent()) {
            throw new IllegalStateException("Result already completed for order: " + order.getOrderNumber());
        }

        TestResult result = new TestResult();
        result.setOrder(order);
        result.setResultValue(request.resultValue().trim());
        result.setTechnicianNotes(request.technicianNotes().trim());

        order.setStatus(OrderStatus.COMPLETED);
        testOrderRepository.save(order);

        return testResultRepository.save(result);
    }

    public TestResult getResultByOrderId(Long orderId) {
        return testResultRepository.findByOrderId(orderId)
                .orElseThrow(() -> new EntityNotFoundException("No completed result found for order id: " + orderId));
    }

    public List<TestResult> getAllCompletedResults() {
        return testResultRepository.findAllByOrderByCompletedAtDesc();
    }
}
