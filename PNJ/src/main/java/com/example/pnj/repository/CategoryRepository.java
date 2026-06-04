package com.example.pnj.repository;

import com.example.pnj.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CategoryRepository extends JpaRepository<Category, String> {
    boolean existsByCategoryCode(String categoryCode);
    Optional<Category> findByCategoryCode(String categoryCode);
    Optional<Category> findTopByOrderByCategoryCodeDesc();

    /** Lấy tất cả hạng mục */
    List<Category> findByActiveTrue();

    /** Lấy tất cả hạng mục gốc (không có cha) */
    List<Category> findByParentIsNullAndActiveTrue();

    /** Lấy tất cả hạng mục con của một hạng mục cha */
    List<Category> findByParentIdAndActiveTrue(String parentId);
}
