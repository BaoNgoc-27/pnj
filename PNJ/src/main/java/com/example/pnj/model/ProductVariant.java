package com.example.pnj.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "product_variants")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProductVariant {

    @Id
    @UuidGenerator
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(nullable = false, unique = true, length = 100)
    private String skuCode;

    @Column(nullable = false, length = 50)
    private String size;

    @Column(precision = 10, scale = 2)
    private BigDecimal weight;

    @Column(length = 20)
    private String weightUnit;

    @Column(nullable = false, precision = 18, scale = 2)
    private BigDecimal importPrice;

    @Column(nullable = false, precision = 18, scale = 2)
    private BigDecimal sellingPrice;

    @Column(precision = 18, scale = 2)
    private BigDecimal discountPrice;

    @Column(nullable = false)
    @Builder.Default
    private Integer totalStock = 0;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
