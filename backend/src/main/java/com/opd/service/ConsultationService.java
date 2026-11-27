package com.opd.service;

import com.opd.dto.ConsultationRequest;
import com.opd.entity.Appointment;
import com.opd.entity.AppointmentStatus;
import com.opd.entity.Consultation;
import com.opd.repository.AppointmentRepository;
import com.opd.repository.ConsultationRepository;
import com.opd.repository.PatientRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ConsultationService {

    private final ConsultationRepository consultationRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;

    public ConsultationService(
            ConsultationRepository consultationRepository,
            AppointmentRepository appointmentRepository,
            PatientRepository patientRepository) {
        this.consultationRepository = consultationRepository;
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
    }

    @Transactional
    public Consultation completeConsultation(ConsultationRequest request) {
        Appointment appointment = appointmentRepository.findById(request.appointmentId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Appointment not found with id: " + request.appointmentId()));

        if (appointment.getStatus() == AppointmentStatus.COMPLETED
                || consultationRepository.findByAppointmentId(appointment.getId()).isPresent()) {
            throw new IllegalStateException("Consultation is already completed for appointment id: " + appointment.getId());
        }

        Consultation consultation = new Consultation();
        consultation.setAppointment(appointment);
        consultation.setBloodPressure(request.bloodPressure().trim());
        consultation.setTemperature(request.temperature().trim());
        consultation.setNotes(request.notes().trim());

        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointmentRepository.save(appointment);

        return consultationRepository.save(consultation);
    }

    public List<Consultation> getCompletedConsultationsByPatient(Long patientId) {
        if (!patientRepository.existsById(patientId)) {
            throw new EntityNotFoundException("Patient not found with id: " + patientId);
        }
        return consultationRepository.findByAppointmentPatientIdOrderByCompletedAtDesc(patientId);
    }

    public List<Consultation> getAllConsultations() {
        return consultationRepository.findAllByOrderByCompletedAtDesc();
    }
}
