package com.opd.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PatientRequest(
        @NotBlank(message = "Patient name is required")
        @Size(max = 120, message = "Name must be at most 120 characters")
        String name,

        @NotBlank(message = "Gender is required")
        @Size(max = 20, message = "Gender must be at most 20 characters")
        String gender,

        @NotNull(message = "Age is required")
        @Min(value = 0, message = "Age must be 0 or greater")
        @Max(value = 150, message = "Age must be 150 or less")
        Integer age,

        @NotBlank(message = "Phone number is required")
        @Size(max = 20, message = "Phone number must be at most 20 characters")
        String phone
) {
}
