package com.example.pnj.repository;

import com.example.pnj.model.ProductImage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductImageRepository extends JpaRepository<ProductImage, String> {
    List<ProductImage> findByProductIdOrderBySortOrderAsc(String productId);
    Optional<ProductImage> findByProductIdAndMainImageTrue(String productId);
    void deleteByProductId(String productId);
}
