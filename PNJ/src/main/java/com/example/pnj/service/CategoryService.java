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
        return categoryRepository.findAll().stream().map(this::toResponse).toList();
    }

    /** Lấy chỉ các hạng mục gốc (cha), kèm danh sách con */
    public List<CategoryResponse> getRootCategories() {
        return categoryRepository.findByParentIsNull()
                .stream().map(this::toResponse).toList();
    }

    /** Lấy danh sách hạng mục con của một hạng mục cha */
    public List<CategoryResponse> getChildren(String parentId) {
        findOrThrow(parentId); // validate cha tồn tại
        return categoryRepository.findByParentId(parentId)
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

        Category category = Category.builder()
                .categoryCode(req.getCategoryCode())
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
            throw new BusinessException(
                    "Không thể xóa hạng mục cha khi còn " + category.getChildren().size() + " hạng mục con. Xóa hạng mục con trước.");
        }
        categoryRepository.deleteById(id);
    }

    // ---- helpers ----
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
