package com.pathology.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record TestOrderRequest(
        @NotBlank(message = "Patient name is required")
        String patientName,

        @NotBlank(message = "Phone number is required")
        String phone,

        @NotNull(message = "Selected test is required")
        Long testId,

        @NotNull(message = "Order date is required")
        LocalDate orderDate
) {
}
