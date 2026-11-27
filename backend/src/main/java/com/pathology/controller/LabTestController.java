package com.pathology.controller;

import com.pathology.dto.LabTestRequest;
import com.pathology.entity.LabTest;
import com.pathology.service.LabTestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tests")
public class LabTestController {

    private final LabTestService labTestService;

    public LabTestController(LabTestService labTestService) {
        this.labTestService = labTestService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LabTest createTest(@Valid @RequestBody LabTestRequest request) {
        return labTestService.createTest(request);
    }

    @GetMapping
    public List<LabTest> getTests(@RequestParam(required = false) String q) {
        return labTestService.getTests(q);
    }
}
