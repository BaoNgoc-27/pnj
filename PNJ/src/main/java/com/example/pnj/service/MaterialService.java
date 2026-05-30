package com.example.pnj.service;

import com.example.pnj.dto.request.MaterialRequest;
import com.example.pnj.dto.response.MaterialResponse;
import com.example.pnj.exception.DuplicateResourceException;
import com.example.pnj.exception.ResourceNotFoundException;
import com.example.pnj.model.Material;
import com.example.pnj.model.enums.MaterialType;
import com.example.pnj.repository.MaterialRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MaterialService {

    private final MaterialRepository materialRepository;

    public Page<MaterialResponse> getAll(String type, Pageable pageable) {
        MaterialType matType = (type != null && !type.isBlank()) ? MaterialType.valueOf(type) : null;
        return materialRepository.findAllActiveByType(matType, pageable).map(this::toResponse);
    }

    public List<MaterialResponse> getAllList(String type) {
        MaterialType matType = (type != null && !type.isBlank()) ? MaterialType.valueOf(type) : null;
        return materialRepository.findAllActiveByType(matType).stream().map(this::toResponse).toList();
    }

    public MaterialResponse getById(String id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public MaterialResponse create(MaterialRequest req) {
        String code = req.getMaterialCode() != null && !req.getMaterialCode().trim().isEmpty()
            ? req.getMaterialCode()
            : generateMaterialCode();
            
        if (materialRepository.existsByMaterialCode(code)) {
            throw new DuplicateResourceException("Material code already exists: " + code);
        }
        Material material = Material.builder()
                .materialCode(code)
                .materialName(req.getMaterialName())
                .type(MaterialType.valueOf(req.getType()))
                .description(req.getDescription())
                .active(req.getActive() != null ? req.getActive() : true)
                .build();
        return toResponse(materialRepository.save(material));
    }

    @Transactional
    public MaterialResponse update(String id, MaterialRequest req) {
        Material material = findOrThrow(id);
        if (req.getMaterialCode() != null && !req.getMaterialCode().trim().isEmpty()) {
            if (!material.getMaterialCode().equals(req.getMaterialCode())
                    && materialRepository.existsByMaterialCode(req.getMaterialCode())) {
                throw new DuplicateResourceException("Material code already exists: " + req.getMaterialCode());
            }
            material.setMaterialCode(req.getMaterialCode());
        }
        material.setMaterialName(req.getMaterialName());
        material.setType(MaterialType.valueOf(req.getType()));
        material.setDescription(req.getDescription());
        if (req.getActive() != null) material.setActive(req.getActive());
        return toResponse(materialRepository.save(material));
    }

    @Transactional
    public void delete(String id) {
        Material material = findOrThrow(id);
        material.setActive(false);
        materialRepository.save(material);
    }

    private String generateMaterialCode() {
        return materialRepository.findTopByOrderByMaterialCodeDesc()
                .map(Material::getMaterialCode)
                .filter(c -> c.startsWith("MAT"))
                .map(c -> {
                    try {
                        int num = Integer.parseInt(c.substring(3));
                        return String.format("MAT%03d", num + 1);
                    } catch (Exception e) {
                        return "MAT001";
                    }
                })
                .orElse("MAT001");
    }

    // ---- helpers ----
    private Material findOrThrow(String id) {
        return materialRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Material", String.valueOf(id)));
    }

    private MaterialResponse toResponse(Material m) {
        return MaterialResponse.builder()
                .id(m.getId())
                .materialCode(m.getMaterialCode())
                .materialName(m.getMaterialName())
                .type(m.getType().name())
                .description(m.getDescription())
                .active(m.getActive())
                .build();
    }
}
