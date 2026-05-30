package com.example.pnj.repository;

import com.example.pnj.model.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProductVariantRepository extends JpaRepository<ProductVariant, String> {
    Optional<ProductVariant> findBySkuCode(String skuCode);
    boolean existsBySkuCode(String skuCode);
}
