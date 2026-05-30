package com.example.pnj.dto.response;

import lombok.*;

import java.time.LocalDateTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProductImageResponse {
    private String id;
    private String productId;
    private String imageUrl;
    private String publicId;
    private Boolean mainImage;
    private Integer sortOrder;
    private LocalDateTime createdAt;
}
