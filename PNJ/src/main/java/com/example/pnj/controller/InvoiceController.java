package com.example.pnj.controller;

import com.example.pnj.dto.request.InvoiceRequest;
import com.example.pnj.dto.response.ApiResponse;
import com.example.pnj.dto.response.InvoiceResponse;
import com.example.pnj.service.InvoicePdfService;
import com.example.pnj.service.InvoiceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;

import java.util.List;

@RestController
@RequestMapping("/api/invoices")
@RequiredArgsConstructor
public class InvoiceController {

    private final InvoiceService invoiceService;
    private final InvoicePdfService invoicePdfService;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<InvoiceResponse>>> getAll(
            @PageableDefault(size = 10, sort = "createdAt", direction = org.springframework.data.domain.Sort.Direction.DESC) Pageable pageable
    ) {
        return ResponseEntity.ok(ApiResponse.ok(invoiceService.getAll(pageable)));
    }

    @GetMapping("/list")
    public ResponseEntity<ApiResponse<List<InvoiceResponse>>> getList() {
        return ResponseEntity.ok(ApiResponse.ok(invoiceService.getAllList()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<InvoiceResponse>> getById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok(invoiceService.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<InvoiceResponse>> create(
            @Valid @RequestBody InvoiceRequest req,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Invoice created",
                        invoiceService.create(req, userDetails.getUsername())));
    }

    @PatchMapping("/{id}/cancel")
    public ResponseEntity<ApiResponse<InvoiceResponse>> cancel(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok("Invoice cancelled", invoiceService.cancel(id)));
    }

    /**
     * Xuất / Xem PDF hóa đơn.
     * GET /api/invoices/{id}/pdf           → tải file về (attachment)
     * GET /api/invoices/{id}/pdf?inline=true → xem trực tiếp trong browser
     */
    @GetMapping(value = "/{id}/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> downloadPdf(
            @PathVariable String id,
            @RequestParam(defaultValue = "false") boolean inline) {
        InvoiceResponse invoice = invoiceService.getById(id);
        byte[] pdf = invoicePdfService.generateInvoicePdf(invoice);
        String disposition = inline
                ? "inline; filename=\"invoice-" + invoice.getInvoiceCode() + ".pdf\""
                : "attachment; filename=\"invoice-" + invoice.getInvoiceCode() + ".pdf\"";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition)
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}

