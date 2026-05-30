package com.example.pnj.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CategoryRequest {

    @NotBlank
    @Size(max = 50)
    private String categoryCode;

    @NotBlank
    @Size(max = 100)
    private String categoryName;

    private String description;

    private Boolean active;

    /**
     * ID của hạng mục cha.
     * null = tạo hạng mục gốc (cha).
     * Có giá trị = tạo hạng mục con thuộc hạng mục cha đó.
     */
    private String parentId;
}
