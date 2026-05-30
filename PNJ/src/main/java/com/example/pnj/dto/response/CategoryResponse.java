package com.example.pnj.dto.response;

import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CategoryResponse {
    private String id;
    private String categoryCode;
    private String categoryName;
    private String description;
    private Boolean active;

    /** null nếu đây là hạng mục gốc */
    private String parentId;
    private String parentName;

    /** Danh sách hạng mục con trực tiếp (chỉ 1 cấp) */
    private List<ChildCategoryResponse> children;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    /** DTO gọn cho hạng mục con — tránh đệ quy vô hạn */
    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class ChildCategoryResponse {
        private String id;
        private String categoryCode;
        private String categoryName;
        private Boolean active;
    }
}
