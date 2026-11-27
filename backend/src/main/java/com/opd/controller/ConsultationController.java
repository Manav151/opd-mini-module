package com.opd.controller;

import com.opd.dto.ConsultationRequest;
import com.opd.entity.Consultation;
import com.opd.service.ConsultationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/consultations")
public class ConsultationController {

    private final ConsultationService consultationService;

    public ConsultationController(ConsultationService consultationService) {
        this.consultationService = consultationService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Consultation completeConsultation(@Valid @RequestBody ConsultationRequest request) {
        return consultationService.completeConsultation(request);
    }

    @GetMapping("/patient/{patientId}")
    public List<Consultation> getCompletedByPatient(@PathVariable Long patientId) {
        return consultationService.getCompletedConsultationsByPatient(patientId);
    }

    @GetMapping
    public List<Consultation> getAllConsultations() {
        return consultationService.getAllConsultations();
    }
}
