package com.example.pnj.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import com.example.pnj.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

/**
 * Service upload / delete ảnh lên Cloudinary.
 * Thư mục lưu: "pnj/products" để dễ quản lý.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class CloudinaryService {

    private static final String FOLDER = "pnj/products";

    private final Cloudinary cloudinary;

    /**
     * Upload một file ảnh lên Cloudinary.
     *
     * @param file MultipartFile từ request
     * @return Map chứa "url" (secure_url) và "publicId" (public_id)
     */
    @SuppressWarnings("unchecked")
    public Map<String, String> upload(MultipartFile file) {
        validateImageFile(file);
        try {
            Map<String, Object> result = cloudinary.uploader().upload(
                    file.getBytes(),
                    ObjectUtils.asMap(
                            "folder", FOLDER,
                            "resource_type", "image",
                            "use_filename", false,
                            "unique_filename", true
                    )
            );
            String url = (String) result.get("secure_url");
            String publicId = (String) result.get("public_id");
            log.info("Cloudinary upload success: publicId={}, url={}", publicId, url);
            return Map.of("url", url, "publicId", publicId);
        } catch (IOException e) {
            log.error("Cloudinary upload failed", e);
            throw new BusinessException("Failed to upload image: " + e.getMessage());
        }
    }

    /**
     * Xóa ảnh trên Cloudinary theo publicId.
     *
     * @param publicId public_id trả về lúc upload
     */
    public void delete(String publicId) {
        if (publicId == null || publicId.isBlank()) return;
        try {
            cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
            log.info("Cloudinary delete success: publicId={}", publicId);
        } catch (IOException e) {
            // Ghi log nhưng không fail — tránh block nghiệp vụ vì ảnh trên cloud đã cũ
            log.warn("Cloudinary delete failed for publicId={}: {}", publicId, e.getMessage());
        }
    }

    // ---- helpers ----
    private void validateImageFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("Image file must not be empty");
        }
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new BusinessException("File must be an image (jpg, png, webp, ...)");
        }
    }
}
