package com.example.pnj.repository;

import com.example.pnj.model.Material;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.pnj.model.enums.MaterialType;

@Repository
public interface MaterialRepository extends JpaRepository<Material, String> {
    boolean existsByMaterialCode(String materialCode);
    Optional<Material> findByMaterialCode(String materialCode);

    Optional<Material> findTopByOrderByMaterialCodeDesc();

    @Query("SELECT m FROM Material m WHERE m.active = true AND (:type IS NULL OR m.type = :type)")
    Page<Material> findAllActiveByType(@Param("type") MaterialType type, Pageable pageable);

    @Query("SELECT m FROM Material m WHERE m.active = true AND (:type IS NULL OR m.type = :type)")
    List<Material> findAllActiveByType(@Param("type") MaterialType type);
}
