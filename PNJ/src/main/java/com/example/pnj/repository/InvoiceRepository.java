package com.example.pnj.repository;

import com.example.pnj.model.Invoice;
import com.example.pnj.model.enums.InvoiceStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, String>,
        JpaSpecificationExecutor<Invoice> {

    Optional<Invoice> findByInvoiceCode(String invoiceCode);
    boolean existsByInvoiceCode(String invoiceCode);

    @EntityGraph(attributePaths = {"branch", "saleStaff"})
    Page<Invoice> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"branch", "saleStaff"})
    List<Invoice> findAll();
    List<Invoice> findByBranchId(String branchId);
    List<Invoice> findBySaleStaffId(String staffId);
    List<Invoice> findByStatus(InvoiceStatus status);

    /** Thống kê doanh thu theo khoảng thời gian và chi nhánh */
    @Query("""
            SELECT COALESCE(SUM(i.finalAmount), 0)
            FROM Invoice i
            WHERE i.status = :status
              AND (:branchId IS NULL OR i.branch.id = :branchId)
              AND i.createdAt BETWEEN :from AND :to
            """)
    java.math.BigDecimal sumRevenue(@Param("branchId") String branchId,
                                    @Param("from") LocalDateTime from,
                                    @Param("to") LocalDateTime to,
                                    @Param("status") InvoiceStatus status);

    @Query("""
            SELECT 
                COALESCE(SUM(i.totalAmount), 0),
                COALESCE(SUM(i.discountAmount), 0),
                COALESCE(SUM(i.finalAmount), 0)
            FROM Invoice i
            WHERE i.status = :status
              AND (:branchId IS NULL OR i.branch.id = :branchId)
              AND i.createdAt BETWEEN :from AND :to
            """)
    List<Object[]> sumStatistics(@Param("branchId") String branchId,
                                 @Param("from") LocalDateTime from,
                                 @Param("to") LocalDateTime to,
                                 @Param("status") InvoiceStatus status);

    @Query("""
            SELECT COUNT(i)
            FROM Invoice i
            WHERE i.status = :status
              AND (:branchId IS NULL OR i.branch.id = :branchId)
              AND i.createdAt BETWEEN :from AND :to
            """)
    Long countPaid(@Param("branchId") String branchId,
                   @Param("from") LocalDateTime from,
                   @Param("to") LocalDateTime to,
                   @Param("status") InvoiceStatus status);

    @Query("""
            SELECT YEAR(i.createdAt), MONTH(i.createdAt),
                   COALESCE(SUM(i.finalAmount), 0),
                   COUNT(i),
                   COALESCE(SUM(i.discountAmount), 0)
            FROM Invoice i
            WHERE i.status = :status
              AND (:branchId IS NULL OR i.branch.id = :branchId)
              AND i.createdAt BETWEEN :from AND :to
            GROUP BY YEAR(i.createdAt), MONTH(i.createdAt)
            ORDER BY YEAR(i.createdAt), MONTH(i.createdAt)
            """)
    List<Object[]> monthlyRevenue(@Param("branchId") String branchId,
                                  @Param("from") LocalDateTime from,
                                  @Param("to") LocalDateTime to,
                                  @Param("status") InvoiceStatus status);
}
