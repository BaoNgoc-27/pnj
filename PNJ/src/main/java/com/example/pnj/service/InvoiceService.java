package com.example.pnj.service;

import com.example.pnj.dto.request.InvoiceRequest;
import com.example.pnj.dto.response.InvoiceResponse;
import com.example.pnj.exception.BusinessException;
import com.example.pnj.exception.ResourceNotFoundException;
import com.example.pnj.model.*;
import com.example.pnj.model.enums.InvoiceStatus;
import com.example.pnj.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final InvoiceItemRepository invoiceItemRepository;
    private final BranchRepository branchRepository;
    private final UserRepository userRepository;
    private final ProductVariantRepository productVariantRepository;
    private final InventoryRepository inventoryRepository;

    public Page<InvoiceResponse> getAll(Pageable pageable) {
        return invoiceRepository.findAll(pageable).map(this::toResponse);
    }

    public List<InvoiceResponse> getAllList() {
        return invoiceRepository.findAll().stream().map(this::toResponse).toList();
    }

    public InvoiceResponse getById(String id) {
        return toResponse(findOrThrow(id));
    }

    /**
     * Tạo hóa đơn bán hàng.
     * Logic giá: nếu request không truyền sellingPrice → dùng products.sellingPrice làm snapshot.
     * InvoiceItem.sellingPrice = giá lúc bán (snapshot), KHÔNG cập nhật về sau.
     */
    @Transactional
    public InvoiceResponse create(InvoiceRequest req, String staffUsername) {
        Branch branch = branchRepository.findById(req.getBranchId())
                .orElseThrow(() -> new ResourceNotFoundException("Branch", req.getBranchId()));
        User staff = userRepository.findByUsername(staffUsername)
                .orElseThrow(() -> new ResourceNotFoundException("User", staffUsername));

        List<InvoiceItem> items = new ArrayList<>();
        BigDecimal totalAmount = BigDecimal.ZERO;

        for (InvoiceRequest.InvoiceItemRequest itemReq : req.getItems()) {
            ProductVariant variant = productVariantRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException("ProductVariant", itemReq.getProductId()));

            // Kiểm tra tồn kho tại chi nhánh
            Inventory inventory = inventoryRepository
                    .findByProductVariantIdAndBranchId(itemReq.getProductId(), req.getBranchId())
                    .orElseThrow(() -> new BusinessException(
                            "Variant " + variant.getSkuCode() + " not stocked at this branch"));
            if (inventory.getQuantity() < itemReq.getQuantity()) {
                throw new BusinessException(
                        "Insufficient stock for " + variant.getSkuCode()
                        + ": available=" + inventory.getQuantity()
                        + " requested=" + itemReq.getQuantity());
            }

            // ★ SNAPSHOT GIÁ: ưu tiên giá từ request (có thể đã áp giảm riêng), fallback về sellingPrice hiện tại
            BigDecimal snapshotPrice = itemReq.getSellingPrice() != null
                    ? itemReq.getSellingPrice()
                    : variant.getSellingPrice();

            BigDecimal itemDiscount = itemReq.getDiscountAmount() != null
                    ? itemReq.getDiscountAmount() : BigDecimal.ZERO;
            BigDecimal lineTotal = snapshotPrice
                    .multiply(BigDecimal.valueOf(itemReq.getQuantity()))
                    .subtract(itemDiscount);

            items.add(InvoiceItem.builder()
                    .productVariant(variant)
                    .productCode(variant.getSkuCode())   // snapshot
                    .productName(variant.getProduct().getProductName() + " - " + variant.getSize())   // snapshot
                    .quantity(itemReq.getQuantity())
                    .sellingPrice(snapshotPrice)             // snapshot
                    .importPrice(variant.getImportPrice() != null ? variant.getImportPrice() : BigDecimal.ZERO) // snapshot
                    .discountAmount(itemDiscount)
                    .lineTotal(lineTotal)
                    .build());

            totalAmount = totalAmount.add(lineTotal);

            // Trừ tồn kho
            inventory.setQuantity(inventory.getQuantity() - itemReq.getQuantity());
            inventory.setUpdatedAt(LocalDateTime.now());
            inventoryRepository.save(inventory);
        }

        BigDecimal invoiceDiscount = req.getDiscountAmount() != null ? req.getDiscountAmount() : BigDecimal.ZERO;
        BigDecimal finalAmount = totalAmount.subtract(invoiceDiscount);

        String invoiceCode = "INV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Invoice invoice = invoiceRepository.save(Invoice.builder()
                .invoiceCode(invoiceCode)
                .branch(branch)
                .saleStaff(staff)
                .customerName(req.getCustomerName())
                .customerPhone(req.getCustomerPhone())
                .totalAmount(totalAmount)
                .discountAmount(invoiceDiscount)
                .finalAmount(finalAmount)
                .paymentMethod(req.getPaymentMethod())
                .status(InvoiceStatus.PAID)
                .createdAt(LocalDateTime.now())
                .build());

        // Gắn FK invoice vào từng item rồi lưu
        items.forEach(item -> item.setInvoice(invoice));
        invoiceItemRepository.saveAll(items);

        return toResponse(invoice);
    }

    @Transactional
    public InvoiceResponse cancel(String id) {
        Invoice invoice = findOrThrow(id);
        if (invoice.getStatus() == InvoiceStatus.CANCELLED) {
            throw new BusinessException("Invoice is already cancelled");
        }
        // Hoàn kho — bắt buộc phải tìm thấy, nếu không throw lỗi để tránh dữ liệu không nhất quán
        List<InvoiceItem> items = invoiceItemRepository.findByInvoiceId(id);
        for (InvoiceItem item : items) {
            Inventory inv = inventoryRepository
                    .findByProductVariantIdAndBranchId(item.getProductVariant().getId(), invoice.getBranch().getId())
                    .orElseThrow(() -> new BusinessException(
                            "Cannot restore stock: inventory not found for variant "
                            + item.getProductCode() + " at branch " + invoice.getBranch().getBranchName()));
            inv.setQuantity(inv.getQuantity() + item.getQuantity());
            inv.setUpdatedAt(LocalDateTime.now());
            inventoryRepository.save(inv);
        }
        invoice.setStatus(InvoiceStatus.CANCELLED);
        return toResponse(invoiceRepository.save(invoice));
    }

    // ---- helpers ----
    private Invoice findOrThrow(String id) {
        return invoiceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Invoice", id));
    }

    private InvoiceResponse toResponse(Invoice inv) {
        List<InvoiceItem> items = invoiceItemRepository.findByInvoiceId(inv.getId());
        List<InvoiceResponse.InvoiceItemResponse> itemResponses = items.stream()
                .map(i -> InvoiceResponse.InvoiceItemResponse.builder()
                        .id(i.getId())
                        .productId(i.getProductVariant().getId())
                        .productCode(i.getProductCode())
                        .productName(i.getProductName())
                        .quantity(i.getQuantity())
                        .sellingPrice(i.getSellingPrice())   // snapshot
                        .importPrice((i.getImportPrice() != null && i.getImportPrice().compareTo(BigDecimal.ZERO) > 0)
                                ? i.getImportPrice()
                                : (i.getProductVariant().getImportPrice() != null ? i.getProductVariant().getImportPrice() : BigDecimal.ZERO)) // fallback for old invoices
                        .discountAmount(i.getDiscountAmount())
                        .lineTotal(i.getLineTotal())
                        .build())
                .toList();

        return InvoiceResponse.builder()
                .id(inv.getId())
                .invoiceCode(inv.getInvoiceCode())
                .branchId(inv.getBranch().getId())
                .branchName(inv.getBranch().getBranchName())
                .saleStaffId(inv.getSaleStaff().getId())
                .saleStaffName(inv.getSaleStaff().getFullName())
                .customerName(inv.getCustomerName())
                .customerPhone(inv.getCustomerPhone())
                .totalAmount(inv.getTotalAmount())
                .discountAmount(inv.getDiscountAmount())
                .finalAmount(inv.getFinalAmount())
                .paymentMethod(inv.getPaymentMethod())
                .status(inv.getStatus())
                .createdAt(inv.getCreatedAt())
                .items(itemResponses)
                .build();
    }
}
