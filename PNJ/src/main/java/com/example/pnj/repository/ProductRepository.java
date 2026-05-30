package com.example.pnj.repository;

import com.example.pnj.model.Product;
import com.example.pnj.model.enums.ProductStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;

@Repository
public interface ProductRepository extends JpaRepository<Product, String>,
        JpaSpecificationExecutor<Product> {

    @EntityGraph(attributePaths = {"variants"})
    Page<Product> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"variants"})
    List<Product> findAll();

    boolean existsByProductCode(String productCode);
    Optional<Product> findByProductCode(String productCode);
    Optional<Product> findTopByOrderByProductCodeDesc();
    List<Product> findByCategoryId(String categoryId);
    List<Product> findByMaterialId(Long materialId);
    List<Product> findByStatus(ProductStatus status);
}
