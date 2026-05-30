package com.example.pnj.service;

import com.example.pnj.dto.request.InventoryRequest;
import com.example.pnj.dto.response.InventoryResponse;
import com.example.pnj.exception.DuplicateResourceException;
import com.example.pnj.exception.ResourceNotFoundException;
import com.example.pnj.model.Branch;
import com.example.pnj.model.Inventory;
import com.example.pnj.model.ProductVariant;
import com.example.pnj.repository.BranchRepository;
import com.example.pnj.repository.InventoryRepository;
import com.example.pnj.repository.ProductVariantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final ProductVariantRepository productVariantRepository;
    private final BranchRepository branchRepository;

    public Page<InventoryResponse> getAll(Pageable pageable) {
        return inventoryRepository.findAll(pageable).map(this::toResponse);
    }

    public List<InventoryResponse> getAllList() {
        return inventoryRepository.findAll().stream().map(this::toResponse).toList();
    }

    public List<InventoryResponse> getByBranch(String branchId) {
        return inventoryRepository.findByBranchId(branchId).stream().map(this::toResponse).toList();
    }

    public List<InventoryResponse> getByProduct(String variantId) {
        return inventoryRepository.findByProductVariantId(variantId).stream().map(this::toResponse).toList();
    }

    public List<InventoryResponse> getLowStock() {
        return inventoryRepository.findLowStock().stream().map(this::toResponse).toList();
    }

    @Transactional
    public InventoryResponse upsert(InventoryRequest req) {
        ProductVariant variant = productVariantRepository.findById(req.getProductId()) // Assuming productId in req is now variantId
                .orElseThrow(() -> new ResourceNotFoundException("ProductVariant", req.getProductId()));
        Branch branch = branchRepository.findById(req.getBranchId())
                .orElseThrow(() -> new ResourceNotFoundException("Branch", req.getBranchId()));

        Inventory inventory = inventoryRepository
                .findByProductVariantIdAndBranchId(req.getProductId(), req.getBranchId())
                .orElse(Inventory.builder().productVariant(variant).branch(branch).build());

        inventory.setQuantity(req.getQuantity());
        if (req.getMinQuantity() != null) inventory.setMinQuantity(req.getMinQuantity());
        inventory.setUpdatedAt(LocalDateTime.now());
        return toResponse(inventoryRepository.save(inventory));
    }

    /** Điều chỉnh số lượng (cộng/trừ) */
    @Transactional
    public InventoryResponse adjustQuantity(String variantId, String branchId, int delta) {
        Inventory inventory = inventoryRepository.findByProductVariantIdAndBranchId(variantId, branchId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Inventory not found for variant=" + variantId + " branch=" + branchId));
        int newQty = inventory.getQuantity() + delta;
        if (newQty < 0) throw new com.example.pnj.exception.BusinessException(
                "Insufficient stock: available=" + inventory.getQuantity() + " requested=" + Math.abs(delta));
        inventory.setQuantity(newQty);
        inventory.setUpdatedAt(LocalDateTime.now());
        return toResponse(inventoryRepository.save(inventory));
    }

    // ---- helpers ----
    private InventoryResponse toResponse(Inventory inv) {
        boolean low = inv.getMinQuantity() != null && inv.getQuantity() < inv.getMinQuantity();
        return InventoryResponse.builder()
                .id(inv.getId())
                .productId(inv.getProductVariant().getId())
                .productCode(inv.getProductVariant().getSkuCode())
                .productName(inv.getProductVariant().getProduct().getProductName() + " - " + inv.getProductVariant().getSize())
                .branchId(inv.getBranch().getId())
                .branchName(inv.getBranch().getBranchName())
                .quantity(inv.getQuantity())
                .minQuantity(inv.getMinQuantity())
                .lowStock(low)
                .updatedAt(inv.getUpdatedAt())
                .build();
    }
}
