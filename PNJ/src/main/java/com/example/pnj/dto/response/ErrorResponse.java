package com.example.pnj.dto.response;

import lombok.*;

import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class ErrorResponse {
    private String message;
    private Map<String, String> errors;
}
