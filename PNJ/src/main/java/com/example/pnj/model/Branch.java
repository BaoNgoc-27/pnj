package com.example.pnj.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;

@Entity
@Table(name = "branches")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Branch {

    @Id
    @UuidGenerator
    private String id;

    @Column(nullable = false, unique = true, length = 50)
    private String branchCode;

    @Column(nullable = false, length = 150)
    private String branchName;

    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(length = 20)
    private String phone;

    private Double latitude;

    private Double longitude;

    private Boolean active;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}