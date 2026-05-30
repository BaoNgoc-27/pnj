package com.example.pnj.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;

@Entity
@Table(name = "product_images")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductImage {

    @Id
    @UuidGenerator
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(nullable = false)
    private String imageUrl;

    /** Cloudinary public_id – dùng để xóa ảnh trên cloud khi cần */
    @Column(length = 255)
    private String publicId;

    private Boolean mainImage;

    private Integer sortOrder;

    private LocalDateTime createdAt;
}