package com.example.pnj.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BranchRequest {

    @Size(max = 50)
    private String branchCode;

    @NotBlank
    @Size(max = 150)
    private String branchName;

    private String address;

    @Size(max = 20)
    private String phone;

    private Double latitude;

    private Double longitude;

    private Boolean active;
}
