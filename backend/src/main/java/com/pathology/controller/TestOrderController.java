package com.pathology.controller;

import com.pathology.dto.TestOrderRequest;
import com.pathology.entity.TestOrder;
import com.pathology.service.TestOrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class TestOrderController {

    private final TestOrderService testOrderService;

    public TestOrderController(TestOrderService testOrderService) {
        this.testOrderService = testOrderService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TestOrder createOrder(@Valid @RequestBody TestOrderRequest request) {
        return testOrderService.createOrder(request);
    }

    @GetMapping("/today")
    public List<TestOrder> getTodaysOrders() {
        return testOrderService.getTodaysOrders();
    }

    @GetMapping
    public List<TestOrder> getAllOrders() {
        return testOrderService.getAllOrders();
    }
}
