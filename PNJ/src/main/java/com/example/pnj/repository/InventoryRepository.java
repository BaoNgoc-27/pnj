package com.example.pnj.repository;

import com.example.pnj.model.Inventory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import org.springframework.data.repository.query.Param;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;

import java.util.List;
import java.util.Optional;

@Repository
public interface InventoryRepository extends JpaRepository<Inventory, String> {

    @EntityGraph(attributePaths = {"productVariant", "branch"})
    Page<Inventory> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"productVariant", "branch"})
    List<Inventory> findAll();

    Optional<Inventory> findByProductVariantIdAndBranchId(String variantId, String branchId);

    List<Inventory> findByBranchId(String branchId);

    List<Inventory> findByProductVariantId(String variantId);

    /** Tìm tồn kho < minQuantity (cảnh báo hàng sắp hết) */
    @Query("SELECT i FROM Inventory i WHERE i.minQuantity IS NOT NULL AND i.quantity <= i.minQuantity AND (:branchId IS NULL OR i.branch.id = :branchId)")
    List<Inventory> findLowStock(@Param("branchId") String branchId);

    /** Tổng tồn kho của 1 sản phẩm trên tất cả chi nhánh */
    @Query("SELECT COALESCE(SUM(i.quantity), 0) FROM Inventory i WHERE i.productVariant.product.id = :productId")
    Integer sumQuantityByProductId(@Param("productId") String productId);

    /** Tổng tồn kho của 1 biến thể trên tất cả chi nhánh */
    @Query("SELECT COALESCE(SUM(i.quantity), 0) FROM Inventory i WHERE i.productVariant.id = :variantId")
    Integer sumQuantityByVariantId(@Param("variantId") String variantId);
}
