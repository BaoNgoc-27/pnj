package com.example.pnj.service;

import com.example.pnj.dto.response.ProductImageResponse;
import com.example.pnj.exception.ResourceNotFoundException;
import com.example.pnj.model.Product;
import com.example.pnj.model.ProductImage;
import com.example.pnj.repository.ProductImageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductImageService {

    private final ProductImageRepository productImageRepository;
    private final ProductService productService;
    private final CloudinaryService cloudinaryService;

    public List<ProductImageResponse> getByProduct(String productId) {
        productService.findOrThrow(productId); // validate product exists
        return productImageRepository.findByProductIdOrderBySortOrderAsc(productId)
                .stream().map(this::toResponse).toList();
    }

    /**
     * Upload ảnh lên Cloudinary rồi lưu metadata vào DB.
     *
     * @param productId  ID sản phẩm
     * @param file       File ảnh từ multipart request
     * @param mainImage  true nếu là ảnh đại diện
     * @param sortOrder  Thứ tự hiển thị
     */
    @Transactional
    public ProductImageResponse addImage(String productId, MultipartFile file,
                                         Boolean mainImage, Integer sortOrder) {
        Product product = productService.findOrThrow(productId);

        // Upload lên Cloudinary
        Map<String, String> uploadResult = cloudinaryService.upload(file);
        String imageUrl = uploadResult.get("url");
        String publicId = uploadResult.get("publicId");

        // Nếu set mainImage = true thì reset ảnh chính hiện tại
        if (Boolean.TRUE.equals(mainImage)) {
            productImageRepository.findByProductIdAndMainImageTrue(productId)
                    .ifPresent(img -> {
                        img.setMainImage(false);
                        productImageRepository.save(img);
                    });
        }

        ProductImage image = ProductImage.builder()
                .product(product)
                .imageUrl(imageUrl)
                .publicId(publicId)
                .mainImage(mainImage != null ? mainImage : false)
                .sortOrder(sortOrder)
                .createdAt(LocalDateTime.now())
                .build();
        return toResponse(productImageRepository.save(image));
    }

    /**
     * Xóa ảnh khỏi DB và đồng thời xóa trên Cloudinary.
     */
    @Transactional
    public void deleteImage(String imageId) {
        ProductImage image = productImageRepository.findById(imageId)
                .orElseThrow(() -> new ResourceNotFoundException("ProductImage", imageId));
        // Xóa trên Cloudinary trước (không fail nếu lỗi cloud)
        cloudinaryService.delete(image.getPublicId());
        productImageRepository.delete(image);
    }

    // ---- helpers ----
    private ProductImageResponse toResponse(ProductImage img) {
        return ProductImageResponse.builder()
                .id(img.getId())
                .productId(img.getProduct().getId())
                .imageUrl(img.getImageUrl())
                .publicId(img.getPublicId())
                .mainImage(img.getMainImage())
                .sortOrder(img.getSortOrder())
                .createdAt(img.getCreatedAt())
                .build();
    }
}
