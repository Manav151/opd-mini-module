package com.pathology.service;

import com.pathology.dto.LabTestRequest;
import com.pathology.entity.LabTest;
import com.pathology.repository.LabTestRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class LabTestService {

    private final LabTestRepository labTestRepository;

    public LabTestService(LabTestRepository labTestRepository) {
        this.labTestRepository = labTestRepository;
    }

    public LabTest createTest(LabTestRequest request) {
        String code = request.code().trim().toUpperCase();
        if (labTestRepository.existsByCodeIgnoreCase(code)) {
            throw new IllegalStateException("Test code already exists: " + code);
        }

        LabTest test = new LabTest();
        test.setName(request.name().trim());
        test.setCode(code);
        test.setSampleType(request.sampleType().trim());
        test.setNormalRange(request.normalRange().trim());
        test.setPrice(request.price());
        return labTestRepository.save(test);
    }

    public List<LabTest> getTests(String search) {
        if (search != null && !search.isBlank()) {
            return labTestRepository.findByNameContainingIgnoreCaseOrderByCreatedAtDesc(search.trim());
        }
        return labTestRepository.findAllByOrderByCreatedAtDesc();
    }
}
