package com.example.pnj.service;

import com.example.pnj.dto.response.InvoiceResponse;
import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.awt.*;
import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;

/**
 * Xuất hóa đơn bán hàng ra file PDF dùng OpenPDF (iText fork, LGPL).
 * Font: FreeSerif (đi kèm OpenPDF) — hỗ trợ Unicode / tiếng Việt đầy đủ.
 */
@Service
@RequiredArgsConstructor
public class InvoicePdfService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");

    public byte[] generateInvoicePdf(InvoiceResponse invoice) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4, 36, 36, 54, 36);
            PdfWriter.getInstance(doc, baos);
            doc.open();

            // ---- Font hỗ trợ tiếng Việt (Unicode) ----
            Font titleFont  = buildFont(18, Font.BOLD,  Color.BLACK);
            Font headerFont = buildFont(11, Font.BOLD,  Color.BLACK);
            Font normalFont = buildFont(10, Font.NORMAL, Color.BLACK);
            Font smallFont  = buildFont(9,  Font.NORMAL, new Color(90, 90, 90));

            // ---- Header ----
            Paragraph title = new Paragraph("PNJ - HÓA ĐƠN BÁN HÀNG", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingAfter(4f);
            doc.add(title);

            Paragraph subtitle = new Paragraph("Trang sức – Đồng hồ – Quà tặng", smallFont);
            subtitle.setAlignment(Element.ALIGN_CENTER);
            subtitle.setSpacingAfter(12f);
            doc.add(subtitle);

            // ---- Thông tin hóa đơn ----
            doc.add(new Paragraph("Mã hóa đơn : " + invoice.getInvoiceCode(), headerFont));
            doc.add(new Paragraph("Chi nhánh  : " + invoice.getBranchName(), normalFont));
            doc.add(new Paragraph("Nhân viên  : " + invoice.getSaleStaffName(), normalFont));
            if (invoice.getCustomerName() != null)
                doc.add(new Paragraph("Khách hàng : " + invoice.getCustomerName(), normalFont));
            if (invoice.getCustomerPhone() != null)
                doc.add(new Paragraph("Số điện thoại: " + invoice.getCustomerPhone(), normalFont));
            if (invoice.getCreatedAt() != null)
                doc.add(new Paragraph("Ngày       : " + invoice.getCreatedAt().format(DATE_FMT), normalFont));
            doc.add(Chunk.NEWLINE);

            // ---- Bảng sản phẩm ----
            PdfPTable table = new PdfPTable(new float[]{1f, 4f, 1.5f, 2.2f, 2f, 2.2f});
            table.setWidthPercentage(100);
            table.setSpacingAfter(8f);

            String[] headers = {"STT", "Sản phẩm", "SL", "Đơn giá", "Giảm giá", "Thành tiền"};
            for (String h : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(h, headerFont));
                cell.setBackgroundColor(new Color(30, 30, 30));
                // Header text màu trắng
                cell.setHorizontalAlignment(Element.ALIGN_CENTER);
                cell.setPadding(6);
                // OpenPDF không hỗ trợ setForegroundColor trực tiếp — dùng Phrase với font màu trắng
                PdfPCell whiteCell = new PdfPCell(new Phrase(h,
                        buildFont(11, Font.BOLD, Color.WHITE)));
                whiteCell.setBackgroundColor(new Color(40, 40, 40));
                whiteCell.setHorizontalAlignment(Element.ALIGN_CENTER);
                whiteCell.setPadding(6);
                table.addCell(whiteCell);
            }

            int idx = 1;
            for (InvoiceResponse.InvoiceItemResponse item : invoice.getItems()) {
                Color rowBg = (idx % 2 == 0) ? new Color(248, 248, 248) : Color.WHITE;
                table.addCell(coloredCell(String.valueOf(idx++), normalFont, Element.ALIGN_CENTER, rowBg));
                table.addCell(coloredCell(item.getProductCode() + "\n" + item.getProductName(), normalFont, Element.ALIGN_LEFT, rowBg));
                table.addCell(coloredCell(String.valueOf(item.getQuantity()), normalFont, Element.ALIGN_CENTER, rowBg));
                table.addCell(coloredCell(formatMoney(item.getSellingPrice()), normalFont, Element.ALIGN_RIGHT, rowBg));
                table.addCell(coloredCell(item.getDiscountAmount() != null ? formatMoney(item.getDiscountAmount()) : "0 đ", normalFont, Element.ALIGN_RIGHT, rowBg));
                table.addCell(coloredCell(formatMoney(item.getLineTotal()), normalFont, Element.ALIGN_RIGHT, rowBg));
            }
            doc.add(table);

            // ---- Tổng cộng ----
            Paragraph total = new Paragraph("Tổng cộng: " + formatMoney(invoice.getTotalAmount()), headerFont);
            total.setAlignment(Element.ALIGN_RIGHT);
            doc.add(total);

            if (invoice.getDiscountAmount() != null && invoice.getDiscountAmount().signum() > 0) {
                Paragraph discount = new Paragraph("Giảm giá: -" + formatMoney(invoice.getDiscountAmount()), normalFont);
                discount.setAlignment(Element.ALIGN_RIGHT);
                doc.add(discount);
            }

            Paragraph finalAmt = new Paragraph("Thành tiền: " + formatMoney(invoice.getFinalAmount()), titleFont);
            finalAmt.setAlignment(Element.ALIGN_RIGHT);
            finalAmt.setSpacingBefore(4f);
            doc.add(finalAmt);
            doc.add(Chunk.NEWLINE);

            Paragraph payment = new Paragraph("Thanh toán: " + invoice.getPaymentMethod(), smallFont);
            payment.setAlignment(Element.ALIGN_RIGHT);
            doc.add(payment);

            doc.add(Chunk.NEWLINE);
            Paragraph footer = new Paragraph("Cảm ơn quý khách đã mua hàng tại PNJ! Hẹn gặp lại!", smallFont);
            footer.setAlignment(Element.ALIGN_CENTER);
            doc.add(footer);

            doc.close();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Error generating PDF: " + e.getMessage(), e);
        }
    }

    // ---- helpers ----

    /**
     * Tạo Font hỗ trợ tiếng Việt đầy đủ.
     * Arial (fonts/arial.ttf trong classpath) hỗ trợ Unicode/Latin Extended.
     */
    private Font buildFont(float size, int style, Color color) {
        try {
            BaseFont bf = BaseFont.createFont(
                    "fonts/arial.ttf",
                    BaseFont.IDENTITY_H,
                    BaseFont.EMBEDDED);
            return new Font(bf, size, style, color);
        } catch (Exception e) {
            // Fallback: Helvetica (không có dấu tiếng Việt)
            return FontFactory.getFont(FontFactory.HELVETICA, size, style, color);
        }
    }

    private PdfPCell coloredCell(String text, Font font, int alignment, Color bg) {
        PdfPCell c = new PdfPCell(new Phrase(text, font));
        c.setHorizontalAlignment(alignment);
        c.setPadding(5);
        c.setBackgroundColor(bg);
        return c;
    }

    private String formatMoney(java.math.BigDecimal amount) {
        if (amount == null) return "0 đ";
        return String.format("%,.0f đ", amount);
    }
}

