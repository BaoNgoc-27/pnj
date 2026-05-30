package com.example.pnj.dto.response;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MaterialResponse {
    private String id;
    private String materialCode;
    private String materialName;
    private String type;
    private String description;
    private Boolean active;
}
