package com.example.pnj.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UuidGenerator;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "categories")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Category {

    @Id
    @UuidGenerator
    private String id;

    @Column(nullable = false, unique = true, length = 50)
    private String categoryCode;

    @Column(nullable = false, length = 100)
    private String categoryName;

    @Column(columnDefinition = "TEXT")
    private String description;

    private Boolean active;

    /**
     * Hạng mục cha (null = đây là hạng mục gốc/cha).
     * Quan hệ N-1 tự tham chiếu: nhiều hạng mục con thuộc 1 hạng mục cha.
     * Tạo cột parent_id (FK) trong bảng categories.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    private Category parent;

    /**
     * Danh sách hạng mục con (chỉ load khi cần — LAZY).
     * mappedBy = "parent": không tạo thêm bảng, dùng FK parent_id đã có.
     */
    @OneToMany(mappedBy = "parent", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    @Builder.Default
    private List<Category> children = new ArrayList<>();

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}

/*
Ví dụ cấu trúc 2 cấp:
  Nhẫn (parent=null)
    ├── Nhẫn Kim cương (parent=Nhẫn)
    └── Nhẫn Cầu hôn  (parent=Nhẫn)
  Trang sức (parent=null)
    ├── Trang sức Cưới (parent=Trang sức)
    └── Trang sức Nam  (parent=Trang sức)
*/


/*
Danh mục
VD: RING - Nhẫn
NECKLACE - Dây chuyền
EARRING - Bông tai
BRACELET - Lắc tay
GOLD_BAR - Vàng miếng
 */