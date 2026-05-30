package com.example.pnj.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;
import com.example.pnj.model.enums.MaterialType;

@Entity
@Table(name = "materials")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Material {

    @Id
    @UuidGenerator
    private String id;

    @Column(nullable = false, unique = true, length = 50)
    private String materialCode;

    @Column(nullable = false, length = 100)
    private String materialName;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private MaterialType type;

    @Column(columnDefinition = "TEXT")
    private String description;

    private Boolean active;
}

/*
Vật liệu
VD: GOLD_18K - Vàng 18K
GOLD_24K - Vàng 24K
SILVER_925 - Bạc 925
PLATINUM - Bạch kim
 */