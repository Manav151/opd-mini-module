package com.pathology.controller;

import com.pathology.dto.TestResultRequest;
import com.pathology.entity.TestResult;
import com.pathology.service.TestResultService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/results")
public class TestResultController {

    private final TestResultService testResultService;

    public TestResultController(TestResultService testResultService) {
        this.testResultService = testResultService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TestResult enterResult(@Valid @RequestBody TestResultRequest request) {
        return testResultService.enterResult(request);
    }

    @GetMapping("/order/{orderId}")
    public TestResult getResultByOrder(@PathVariable Long orderId) {
        return testResultService.getResultByOrderId(orderId);
    }

    @GetMapping
    public List<TestResult> getAllCompletedResults() {
        return testResultService.getAllCompletedResults();
    }
}
