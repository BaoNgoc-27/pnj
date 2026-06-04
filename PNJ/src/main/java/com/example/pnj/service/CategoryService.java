package com.example.pnj.service;

import com.example.pnj.dto.request.CategoryRequest;
import com.example.pnj.dto.response.CategoryResponse;
import com.example.pnj.exception.BusinessException;
import com.example.pnj.exception.DuplicateResourceException;
import com.example.pnj.exception.ResourceNotFoundException;
import com.example.pnj.model.Category;
import com.example.pnj.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CategoryService {

    private final CategoryRepository categoryRepository;

    /** Lấy toàn bộ hạng mục (phẳng) */
    public List<CategoryResponse> getAll() {
        return categoryRepository.findByActiveTrue().stream().map(this::toResponse).toList();
    }

    /** Lấy chỉ các hạng mục gốc (cha), kèm danh sách con */
    public List<CategoryResponse> getRootCategories() {
        return categoryRepository.findByParentIsNullAndActiveTrue()
                .stream().map(this::toResponse).toList();
    }

    /** Lấy danh sách hạng mục con của một hạng mục cha */
    public List<CategoryResponse> getChildren(String parentId) {
        findOrThrow(parentId); // validate cha tồn tại
        return categoryRepository.findByParentIdAndActiveTrue(parentId)
                .stream().map(this::toResponse).toList();
    }

    public CategoryResponse getById(String id) {
        return toResponse(findOrThrow(id));
    }

    @Transactional
    public CategoryResponse create(CategoryRequest req) {
        if (categoryRepository.existsByCategoryCode(req.getCategoryCode())) {
            throw new DuplicateResourceException("Category code already exists: " + req.getCategoryCode());
        }

        // Gán hạng mục cha nếu có
        Category parent = null;
        if (req.getParentId() != null && !req.getParentId().isBlank()) {
            parent = findOrThrow(req.getParentId());
            // Không cho phép hạng mục cha có cha (chỉ hỗ trợ 2 cấp)
            if (parent.getParent() != null) {
                throw new BusinessException("Chỉ hỗ trợ 2 cấp danh mục. Hạng mục cha đã là hạng mục con.");
            }
        }

        String code = (req.getCategoryCode() == null || req.getCategoryCode().trim().isEmpty())
                ? generateCategoryCode()
                : req.getCategoryCode();

        Category category = Category.builder()
                .categoryCode(code)
                .categoryName(req.getCategoryName())
                .description(req.getDescription())
                .active(req.getActive() != null ? req.getActive() : true)
                .parent(parent)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse update(String id, CategoryRequest req) {
        Category category = findOrThrow(id);
        if (!category.getCategoryCode().equals(req.getCategoryCode())
                && categoryRepository.existsByCategoryCode(req.getCategoryCode())) {
            throw new DuplicateResourceException("Category code already exists: " + req.getCategoryCode());
        }

        // Cập nhật hạng mục cha
        Category parent = null;
        if (req.getParentId() != null && !req.getParentId().isBlank()) {
            if (req.getParentId().equals(id)) {
                throw new BusinessException("Hạng mục không thể là cha của chính nó.");
            }
            parent = findOrThrow(req.getParentId());
            if (parent.getParent() != null) {
                throw new BusinessException("Chỉ hỗ trợ 2 cấp danh mục. Hạng mục cha đã là hạng mục con.");
            }
        }

        category.setCategoryCode(req.getCategoryCode());
        category.setCategoryName(req.getCategoryName());
        category.setDescription(req.getDescription());
        if (req.getActive() != null) category.setActive(req.getActive());
        category.setParent(parent);
        category.setUpdatedAt(LocalDateTime.now());
        return toResponse(categoryRepository.save(category));
    }

    @Transactional
    public void delete(String id) {
        Category category = findOrThrow(id);
        if (!category.getChildren().isEmpty()) {
            boolean hasActiveChildren = category.getChildren().stream().anyMatch(c -> c.getActive() != null && c.getActive());
            if (hasActiveChildren) {
                throw new BusinessException(
                        "Không thể xóa hạng mục cha khi còn hạng mục con đang hoạt động. Xóa hạng mục con trước.");
            }
        }
        category.setActive(false);
        categoryRepository.save(category);
    }

    // ---- helpers ----
    public String generateCategoryCode() {
        return categoryRepository.findTopByOrderByCategoryCodeDesc()
                .map(Category::getCategoryCode)
                .filter(c -> c.startsWith("CAT"))
                .map(c -> {
                    try {
                        int num = Integer.parseInt(c.substring(3));
                        return String.format("CAT%03d", num + 1);
                    } catch (Exception e) {
                        return "CAT001";
                    }
                })
                .orElse("CAT001");
    }

    public Category findOrThrow(String id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", id));
    }

    private CategoryResponse toResponse(Category c) {
        // Map danh sách con (ChildCategoryResponse — chỉ 1 cấp, không đệ quy)
        List<CategoryResponse.ChildCategoryResponse> children = c.getChildren().stream()
                .map(child -> CategoryResponse.ChildCategoryResponse.builder()
                        .id(child.getId())
                        .categoryCode(child.getCategoryCode())
                        .categoryName(child.getCategoryName())
                        .active(child.getActive())
                        .build())
                .toList();

        return CategoryResponse.builder()
                .id(c.getId())
                .categoryCode(c.getCategoryCode())
                .categoryName(c.getCategoryName())
                .description(c.getDescription())
                .active(c.getActive())
                .parentId(c.getParent() != null ? c.getParent().getId() : null)
                .parentName(c.getParent() != null ? c.getParent().getCategoryName() : null)
                .children(children)
                .createdAt(c.getCreatedAt())
                .updatedAt(c.getUpdatedAt())
                .build();
    }
}
