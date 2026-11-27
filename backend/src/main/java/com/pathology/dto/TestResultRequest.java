package com.pathology.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record TestResultRequest(
        @NotNull(message = "Order is required")
        Long orderId,

        @NotBlank(message = "Test result value is required")
        String resultValue,

        @NotBlank(message = "Technician notes are required")
        String technicianNotes
) {
}
