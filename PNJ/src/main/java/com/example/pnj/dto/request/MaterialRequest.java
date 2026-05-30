package com.example.pnj.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MaterialRequest {

    @Size(max = 50)
    private String materialCode;

    @NotBlank
    @Size(max = 100)
    private String materialName;

    @NotBlank
    private String type;

    private String description;

    private Boolean active;
}
