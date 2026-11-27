package com.opd.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ConsultationRequest(
        @NotNull(message = "Appointment is required")
        Long appointmentId,

        @NotBlank(message = "Blood pressure is required")
        @Size(max = 40, message = "Blood pressure must be at most 40 characters")
        String bloodPressure,

        @NotBlank(message = "Temperature is required")
        @Size(max = 40, message = "Temperature must be at most 40 characters")
        String temperature,

        @NotBlank(message = "Consultation notes are required")
        @Size(max = 1000, message = "Notes must be at most 1000 characters")
        String notes
) {
}
