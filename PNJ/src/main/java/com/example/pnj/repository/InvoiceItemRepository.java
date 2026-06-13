package com.example.pnj.repository;

import com.example.pnj.model.InvoiceItem;
import com.example.pnj.model.enums.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InvoiceItemRepository extends JpaRepository<InvoiceItem, String> {

    List<InvoiceItem> findByInvoiceId(String invoiceId);

    List<InvoiceItem> findByProductVariantId(String variantId);

    /** Tổng số lượng đã bán của 1 sản phẩm (chỉ hóa đơn PAID) */
    @Query("SELECT COALESCE(SUM(ii.quantity), 0) FROM InvoiceItem ii WHERE ii.productVariant.id = :productId AND ii.invoice.status = :status")
    Long sumQuantitySoldByProductId(@Param("productId") String productId,
                                    @Param("status") InvoiceStatus status);

    @Query("""
            SELECT COALESCE(SUM(
                ii.lineTotal - (
                    CASE WHEN ii.importPrice IS NULL OR ii.importPrice = 0 
                    THEN COALESCE(ii.productVariant.importPrice, 0)
                    ELSE ii.importPrice END * ii.quantity
                )
            ), 0)
            FROM InvoiceItem ii
            JOIN ii.invoice inv
            WHERE inv.status = :status
              AND (:branchId IS NULL OR inv.branch.id = :branchId)
              AND inv.createdAt BETWEEN :from AND :to
            """)
    java.math.BigDecimal sumItemGrossProfit(@Param("branchId") String branchId,
                                            @Param("from") java.time.LocalDateTime from,
                                            @Param("to") java.time.LocalDateTime to,
                                            @Param("status") InvoiceStatus status);

    /** Top N sản phẩm bán chạy — giới hạn bằng Pageable phía service */
    @Query("""
            SELECT ii.productCode, ii.productName, SUM(ii.quantity) AS totalQty
            FROM InvoiceItem ii
            JOIN ii.invoice inv
            WHERE inv.status = :status
            GROUP BY ii.productCode, ii.productName
            ORDER BY totalQty DESC
            """)
    List<Object[]> findTopSellingProducts(@Param("status") InvoiceStatus status);

    @Query("""
            SELECT COALESCE(SUM(ii.quantity), 0)
            FROM InvoiceItem ii
            JOIN ii.invoice inv
            WHERE inv.status = :status
              AND (:branchId IS NULL OR inv.branch.id = :branchId)
              AND inv.createdAt BETWEEN :from AND :to
            """)
    Long sumQuantitySold(@Param("branchId") String branchId,
                         @Param("from") java.time.LocalDateTime from,
                         @Param("to") java.time.LocalDateTime to,
                         @Param("status") InvoiceStatus status);

    @Query("""
            SELECT YEAR(inv.createdAt), MONTH(inv.createdAt),
                   COALESCE(SUM(
                       ii.lineTotal - (
                           CASE WHEN ii.importPrice IS NULL OR ii.importPrice = 0
                           THEN COALESCE(ii.productVariant.importPrice, 0)
                           ELSE ii.importPrice END * ii.quantity
                       )
                   ), 0)
            FROM InvoiceItem ii
            JOIN ii.invoice inv
            WHERE inv.status = :status
              AND (:branchId IS NULL OR inv.branch.id = :branchId)
              AND inv.createdAt BETWEEN :from AND :to
            GROUP BY YEAR(inv.createdAt), MONTH(inv.createdAt)
            """)
    List<Object[]> monthlyItemGrossProfit(@Param("branchId") String branchId,
                                          @Param("from") java.time.LocalDateTime from,
                                          @Param("to") java.time.LocalDateTime to,
                                          @Param("status") InvoiceStatus status);
}
