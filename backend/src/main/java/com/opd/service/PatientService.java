package com.opd.service;

import com.opd.dto.PatientRequest;
import com.opd.entity.Patient;
import com.opd.repository.PatientRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PatientService {

    private final PatientRepository patientRepository;

    public PatientService(PatientRepository patientRepository) {
        this.patientRepository = patientRepository;
    }

    public Patient createPatient(PatientRequest request) {
        Patient patient = new Patient();
        patient.setName(request.name().trim());
        patient.setGender(request.gender().trim());
        patient.setAge(request.age());
        patient.setPhone(request.phone().trim());
        return patientRepository.save(patient);
    }

    public List<Patient> getPatients(String query) {
        if (query != null && !query.isBlank()) {
            String trimmed = query.trim();
            return patientRepository
                    .findByNameContainingIgnoreCaseOrPhoneContainingIgnoreCaseOrderByCreatedAtDesc(trimmed, trimmed);
        }
        return patientRepository.findAllByOrderByCreatedAtDesc();
    }

    public Patient getPatientById(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Patient not found with id: " + id));
    }
}
