# TÀI LIỆU KIẾN TRÚC & PHÂN QUYỀN HỆ THỐNG PNJ BACKEND

Tài liệu này cung cấp cái nhìn toàn diện về kiến trúc hệ thống quản lý chuỗi cửa hàng vàng bạc đá quý **PNJ**, bao gồm cấu trúc thư mục dự án, mô hình cơ sở dữ liệu (CSDL) và các mối quan hệ thực thể, các luồng nghiệp vụ cốt lõi, cùng ma trận phân quyền truy cập chi tiết.

---

## I. CẤU TRÚC DỰ ÁN (PROJECT STRUCTURE)

Dự án được xây dựng trên nền tảng **Java 17**, **Spring Boot 4.x** và **Maven**, tuân thủ nghiêm ngặt mô hình kiến trúc phân lớp chuẩn (Layered Architecture):

```
d:\project\PNJ\
├── pom.xml                                   # Quản lý dependencies (Security, JWT, OpenPDF, Cloudinary, MapStruct...)
└── src/
    └── main/
        ├── java/com/example/pnj/
        │   ├── PnjApplication.java           # Lớp chạy ứng dụng (Main class)
        │   │
        │   ├── config/                       # LỚP CẤU HÌNH (Application Configuration Beans)
        │   │   └── CloudinaryConfig.java     # Khởi tạo Cloudinary bean từ application.properties
        │   │
        │   ├── controller/                   # LỚP ĐIỀU KHIỂN (REST API Endpoints)
        │   │   ├── AuthController.java       # Đăng nhập, đăng ký, refresh token
        │   │   ├── BranchController.java     # Quản lý chi nhánh
        │   │   ├── CategoryController.java   # Quản lý danh mục sản phẩm (Nhẫn, lắc...)
        │   │   ├── MaterialController.java   # Quản lý chất liệu vàng bạc
        │   │   ├── ProductController.java    # Quản lý sản phẩm & upload ảnh (Cloudinary)
        │   │   ├── InventoryController.java  # Quản lý tồn kho
        │   │   ├── InvoiceController.java    # Lập/Hủy hóa đơn & Xuất/Xem PDF
        │   │   ├── UserController.java       # Quản lý tài khoản nội bộ
        │   │   └── StatisticController.java  # Thống kê doanh thu & Sản phẩm bán chạy
        │   │
        │   ├── service/                      # LỚP NGHIỆP VỤ (Core Business Services)
        │   │   ├── AuthService.java          # Nghiệp vụ xác thực & Đăng ký
        │   │   ├── RefreshTokenService.java  # Nghiệp vụ quản lý Refresh Token
        │   │   ├── CloudinaryService.java    # Upload / Delete ảnh lên Cloudinary CDN
        │   │   ├── ProductService.java       # Quản lý sản phẩm
        │   │   ├── ProductImageService.java  # Quản lý hình ảnh sản phẩm (tích hợp Cloudinary)
        │   │   ├── InventoryService.java     # Quản lý & Cập nhật số lượng kho
        │   │   ├── InvoiceService.java       # Nghiệp vụ lập/hủy hóa đơn & snapshot giá
        │   │   ├── InvoicePdfService.java    # Sinh hóa đơn PDF A4 (font Arial Unicode/tiếng Việt)
        │   │   └── StatisticService.java     # Tổng hợp số liệu báo cáo doanh thu
        │   │
        │   ├── repository/                   # LỚP TRUY XUẤT CƠ SỞ DỮ LIỆU (Spring Data JPA)
        │   │   ├── UserRepository.java
        │   │   ├── RefreshTokenRepository.java
        │   │   ├── BranchRepository.java
        │   │   ├── CategoryRepository.java
        │   │   ├── MaterialRepository.java
        │   │   ├── ProductRepository.java
        │   │   ├── ProductImageRepository.java
        │   │   ├── InventoryRepository.java
        │   │   ├── InvoiceRepository.java    # Dùng @Param enum thay string literal trong JPQL
        │   │   └── InvoiceItemRepository.java
        │   │
        │   ├── model/                        # LỚP THỰC THỂ (JPA Entities / Hibernate)
        │   │   ├── User.java                 # Thông tin nhân viên
        │   │   ├── RefreshToken.java         # Token duy trì đăng nhập
        │   │   ├── Branch.java               # Chi nhánh cửa hàng
        │   │   ├── Category.java             # Danh mục mặt hàng
        │   │   ├── Material.java             # Chất liệu chế tác
        │   │   ├── Product.java              # Thông tin sản phẩm hiện tại
        │   │   ├── ProductImage.java         # Ảnh sản phẩm (lưu URL + publicId Cloudinary)
        │   │   ├── Inventory.java            # Bảng trung gian Tồn kho (Nhiều-Nhiều Branch x Product)
        │   │   ├── Invoice.java              # Thông tin chung hóa đơn bán lẻ
        │   │   ├── InvoiceItem.java          # Chi tiết hóa đơn (Lưu trữ snapshot sản phẩm)
        │   │   └── enums/                    # Danh mục các hằng số (Roles, Status...)
        │   │
        │   ├── dto/                          # LỚP ĐỐI TƯỢNG VẬN CHUYỂN DỮ LIỆU (DTOs)
        │   │   ├── request/                  # DTO nhận yêu cầu từ Client
        │   │   └── response/                 # DTO phản hồi dữ liệu an toàn ra ngoài
        │   │
        │   ├── security/                     # LỚP BẢO MẬT & PHÂN QUYỀN (JWT & Spring Security)
        │   │   ├── SecurityConfig.java       # Cấu hình lọc an ninh, đường dẫn API
        │   │   ├── JwtUtils.java             # Công cụ mã hóa/xác thực JWT
        │   │   ├── JwtAuthFilter.java        # Lọc yêu cầu xác định quyền
        │   │   └── CustomUserDetailsService.java # Nạp thông tin người dùng từ DB
        │   │
        │   └── exception/                    # LỚP XỬ LÝ LỖI TỰ ĐỘNG
        │       ├── GlobalExceptionHandler.java # Bắt lỗi toàn cục
        │       ├── BusinessException.java    # Lỗi nghiệp vụ (400/422)
        │       ├── ResourceNotFoundException.java # Không tìm thấy tài nguyên (404)
        │       └── DuplicateResourceException.java # Trùng lặp dữ liệu (409)
        │
        └── resources/
            ├── application.properties        # Cấu hình CSDL MySQL, Port, JWT, Cloudinary
            └── fonts/
                └── arial.ttf                 # Font Arial nhúng vào PDF (hỗ trợ tiếng Việt)
```

---

## II. THIẾT KẾ CƠ SỞ DỮ LIỆU & MỐI QUAN HỆ (DATABASE RELATIONSHIPS)

Hệ thống sử dụng cơ sở dữ liệu quan hệ **MySQL**. Các bảng CSDL được thiết kế tối ưu hóa đảm bảo tính toàn vẹn dữ liệu và hỗ trợ tốt cho việc kết xuất dữ liệu lịch sử không bị ảnh hưởng khi giá vàng biến động.

### 1. Sơ đồ thực thể quan hệ (ERD - Entity Relationship Diagram)

```mermaid
erDiagram
    branches ||--o{ users : "thuộc về"
    branches ||--o{ inventories : "chứa tồn kho"
    branches ||--o{ invoices : "phát sinh tại"

    users ||--o| refresh_tokens : "sở hữu"
    users ||--o{ invoices : "lập"

    categories ||--o{ products : "phân loại"
    materials ||--o{ products : "chế tác từ"

    products ||--o{ product_images : "có ảnh"
    products ||--o{ inventories : "tồn tại tại"
    products ||--o{ invoice_items : "được bán"

    invoices ||--|{ invoice_items : "chứa"
```

> **Ghi chú quan hệ nhiều-nhiều:** Bảng `inventories` đóng vai trò **bảng trung gian (join table)** giữa `products` và `branches`. Thay vì chỉ lưu khóa ngoại, bảng này còn mang thêm các thuộc tính nghiệp vụ riêng (`quantity`, `min_quantity`) — đây là mẫu thiết kế **Association Table with Attributes**, phù hợp chuẩn cho bài toán quản lý tồn kho đa chi nhánh.

### 2. Mô tả chi tiết các bảng CSDL

#### A. Nhóm Bảng Bảo Mật & Tổ Chức
*   **`users`**: Lưu trữ thông tin tài khoản nhân viên.
    *   `id` (VARCHAR-36, PK): Khóa chính UUID.
    *   `username` (VARCHAR-50, Unique): Tên đăng nhập.
    *   `password` (VARCHAR-255): Mật khẩu đã mã hóa BCrypt.
    *   `full_name` (VARCHAR-100): Họ và tên nhân viên.
    *   `email` (VARCHAR-100, Unique, Nullable).
    *   `phone` (VARCHAR-20, Nullable).
    *   `role` (VARCHAR-30): Vai trò phân quyền (`ADMIN`, `PRODUCT_MANAGER`, `SALE_STAFF`).
    *   `status` (VARCHAR-20): Trạng thái tài khoản (`ACTIVE`, `INACTIVE`, `LOCKED`).
    *   `branch_id` (VARCHAR-36, FK): Chi nhánh nhân viên đang làm việc (Null đối với ADMIN hệ thống).
*   **`refresh_tokens`**: Quản lý phiên làm việc lâu dài (Refresh Token).
    *   `id` (BIGINT, PK, Auto Increment).
    *   `user_id` (VARCHAR-36, FK, Unique): Liên kết 1-1 với `users`.
    *   `token` (VARCHAR-100, Unique): Chuỗi Token UUID.
    *   `expiry_date` (DATETIME): Thời hạn hết hạn của Token.
*   **`branches`**: Quản lý thông tin chi nhánh/cửa hàng PNJ.
    *   `id` (VARCHAR-36, PK): Khóa chính UUID.
    *   `branch_code` (VARCHAR-50, Unique): Mã chi nhánh (ví dụ: `PNJ-HQ`, `PNJ-PN`).
    *   `branch_name` (VARCHAR-150): Tên chi nhánh.
    *   `address` (TEXT): Địa chỉ chi nhánh.
    *   `phone` (VARCHAR-20).
    *   `active` (BOOLEAN): Trạng thái hoạt động.

#### B. Nhóm Bảng Hàng Hóa & Tồn Kho
*   **`categories`**: Danh mục phân loại sản phẩm.
    *   `id` (VARCHAR-36, PK).
    *   `category_code` (VARCHAR-50, Unique): Ví dụ: `RING`, `NECKLACE`.
    *   `category_name` (VARCHAR-100): Ví dụ: Nhẫn, Dây chuyền.
    *   `description` (TEXT).
    *   `active` (BOOLEAN).
*   **`materials`**: Vật liệu/Chất liệu tạo thành sản phẩm.
    *   `id` (BIGINT, PK, Auto Increment).
    *   `material_code` (VARCHAR-50, Unique): Ví dụ: `GOLD-18K`, `PLATINUM`.
    *   `material_name` (VARCHAR-100): Tên hiển thị.
    *   `purity` (VARCHAR-50): Độ tinh khiết (ví dụ: `75%`, `99.99%`).
*   **`products`**: Thông tin sản phẩm hiện tại của hệ thống.
    *   `id` (VARCHAR-36, PK).
    *   `product_code` (VARCHAR-50, Unique): Mã vạch/Mã sản phẩm.
    *   `product_name` (VARCHAR-200): Tên trang sức.
    *   `category_id` (VARCHAR-36, FK): Thuộc danh mục nào.
    *   `material_id` (BIGINT, FK): Làm từ chất liệu gì.
    *   `weight` (DECIMAL(10,2)): Trọng lượng sản phẩm.
    *   `weight_unit` (VARCHAR-20): Đơn vị tính trọng lượng (chỉ, g, carat).
    *   `size` (VARCHAR-50): Kích cỡ/Ni tay.
    *   `gender` (VARCHAR-20): Đối tượng sử dụng (`MALE`, `FEMALE`, `UNISEX`).
    *   `import_price` (DECIMAL(18,2)): Giá vốn nhập vào.
    *   `selling_price` (DECIMAL(18,2)): Giá bán lẻ hiện hành (Biến động theo thị trường giá vàng).
    *   `discount_price` (DECIMAL(18,2), Nullable): Giá sau khuyến mãi.
    *   `status` (VARCHAR-30): Trạng thái kinh doanh (`ACTIVE`, `INACTIVE`, `DISCONTINUED`).
*   **`product_images`**: Hình ảnh minh họa sản phẩm trang sức — **lưu trữ trên Cloudinary CDN**.
    *   `id` (VARCHAR-36, PK).
    *   `product_id` (VARCHAR-36, FK): Liên kết đến sản phẩm.
    *   `image_url` (VARCHAR-255): Secure URL ảnh trên Cloudinary (`https://res.cloudinary.com/...`).
    *   `public_id` (VARCHAR-255): **Cloudinary public_id** — dùng để xóa ảnh trên cloud khi cần.
    *   `main_image` (BOOLEAN): Đánh dấu ảnh đại diện chính của sản phẩm.
    *   `sort_order` (INT): Thứ tự sắp xếp hiển thị.
*   **`inventories`**: **Bảng trung gian (join table) Nhiều-Nhiều** giữa `products` và `branches` — mang thêm thuộc tính tồn kho riêng.
    *   `id` (BIGINT, PK, Auto Increment).
    *   `product_id` (VARCHAR-36, FK): Sản phẩm liên kết.
    *   `branch_id` (VARCHAR-36, FK): Chi nhánh liên kết.
    *   `UNIQUE(product_id, branch_id)`: Đảm bảo mỗi cặp (sản phẩm, chi nhánh) là duy nhất.
    *   `quantity` (INT): **Số lượng thực tế tồn kho của sản phẩm tại chi nhánh này.**
    *   `min_quantity` (INT): Số lượng cảnh báo tối thiểu để báo động nhập hàng.

#### C. Nhóm Bảng Bán Hàng & Giao Dịch
*   **`invoices`**: Lưu thông tin chung của giao dịch bán hàng.
    *   `id` (VARCHAR-36, PK).
    *   `invoice_code` (VARCHAR-50, Unique): Mã hóa đơn ngẫu nhiên (ví dụ: `INV-F923D1B`).
    *   `branch_id` (VARCHAR-36, FK): Nơi thực hiện giao dịch.
    *   `sale_staff_id` (VARCHAR-36, FK): Nhân viên trực tiếp thực hiện tạo hóa đơn.
    *   `customer_name` (VARCHAR-100, Nullable): Họ tên khách hàng mua sắm.
    *   `customer_phone` (VARCHAR-20, Nullable): Số điện thoại liên hệ của khách hàng.
    *   `total_amount` (DECIMAL(18,2)): Tổng tiền hàng (trước giảm giá).
    *   `discount_amount` (DECIMAL(18,2)): Số tiền giảm giá cho cả hóa đơn.
    *   `final_amount` (DECIMAL(18,2)): Tổng số tiền thực thanh toán.
    *   `payment_method` (VARCHAR-30): Phương thức thanh toán (`CASH`, `BANK_TRANSFER`, `CARD`).
    *   `status` (VARCHAR-30): Trạng thái hóa đơn (`PAID`, `CANCELLED`).
    *   `created_at` (DATETIME): Thời gian giao dịch thành công.
*   **`invoice_items`**: Lưu chi tiết sản phẩm trong hóa đơn (**Giải pháp Price Snapshot**).
    *   `id` (VARCHAR-36, PK).
    *   `invoice_id` (VARCHAR-36, FK): Liên kết đến hóa đơn tổng.
    *   `product_id` (VARCHAR-36, FK): Liên kết vật lý đến sản phẩm gốc để tham khảo.
    *   `product_code` (VARCHAR-50): **[Price Snapshot]** Mã sản phẩm tại thời điểm bán.
    *   `product_name` (VARCHAR-200): **[Price Snapshot]** Tên sản phẩm tại thời điểm bán.
    *   `selling_price` (DECIMAL(18,2)): **[Price Snapshot]** Giá bán thực tế tại thời điểm bán (Không thay đổi kể cả khi giá sản phẩm trong bảng `products` bị sửa đổi về sau).
    *   `quantity` (INT): Số lượng sản phẩm khách mua.
    *   `discount_amount` (DECIMAL(18,2)): Tiền chiết khấu trực tiếp cho dòng hàng này.
    *   `line_total` (DECIMAL(18,2)): Thành tiền của dòng hàng (`selling_price x quantity - discount_amount`).

---

## III. CÁC LUỒNG CHỨC NĂNG CHÍNH (CORE FUNCTIONAL FLOWS)

Hệ thống được vận hành xoay quanh 6 luồng nghiệp vụ cốt lõi khép kín:

### 1. Luồng Xác thực & Refresh Token
```
[Client] --- (Username/Password) ---> [POST /api/auth/login]
                                              |
                                   Xác thực credentials
                                   Kiểm tra status = ACTIVE
                                              |
[Client] <-- (JWT Access Token +  <-----------+-- [AuthService]
             Refresh Token)                        [RefreshTokenService]
                                                   (Lưu Refresh Token vào DB)
   |
   +-- (Access Token hết hạn sau 24 giờ)
   |
   v
[Client] --- (Gửi Refresh Token) ---> [POST /api/auth/refreshtoken]
                                              |
                                   Kiểm tra token còn hạn trong DB
                                              |
[Client] <--- (Access Token mới) <-----------+-- [RefreshTokenService]
```

### 2. Luồng Upload Ảnh Sản Phẩm (Cloudinary)
```
UPLOAD:
[Client] --- multipart/form-data (file, mainImage, sortOrder)
          ---> [POST /api/products/{id}/images]
                          |
               [ProductController]
                          |
               [ProductImageService.addImage()]
                          |
               (1) Validate file: type=image/*, size <= 10MB
                          |
               (2) [CloudinaryService.upload()]
                          |   Upload lên Cloudinary CDN
                          |   Folder: "pnj/products"
                          |
                   Nhan ve: { secure_url, public_id }
                          |
               (3) Neu mainImage=true: reset anh chinh cu
                          |
               (4) Luu ProductImage { imageUrl, publicId } vao DB
                          |
[Client] <--- ProductImageResponse { id, imageUrl, publicId, mainImage, ... }

---

XOA ANH:
[Client] --- [DELETE /api/products/{id}/images/{imageId}]
                          |
               [ProductImageService.deleteImage()]
                          |
               (1) Tim ProductImage -> lay publicId
                          |
               (2) [CloudinaryService.delete(publicId)]
                          |   Xoa file tren Cloudinary (log warning neu loi)
                          |
               (3) Xoa record khoi DB
                          |
[Client] <--- 200 "Image deleted"
```

### 3. Luồng Lập Hóa Đơn & Snapshot Giá Bán (Bán Hàng)
```
[SALE_STAFF] --- POST /api/invoices ---> [InvoiceController]
                                                  |
                                       [InvoiceService.create()]
                                                  |
                         (1) Xac thuc chi nhanh & nhan vien tu JWT
                                                  |
                         (2) Voi moi san pham trong gio hang:
                             +---------------------------------------------+
                             | a. Kiem tra ton kho tai chi nhanh            |
                             |    (inventories)                             |
                             |    -> Loi 422 neu khong du hang               |
                             |                                              |
                             | b. PRICE SNAPSHOT:                           |
                             |    Uu tien gia tu request (client chi dinh)  |
                             |    -> Fallback: product.sellingPrice hien tai |
                             |                                              |
                             | c. Tinh: lineTotal = price x qty - discount  |
                             |                                              |
                             | d. Tru kho: inventory.qty -= soldQty         |
                             +---------------------------------------------+
                                                  |
                         (3) finalAmount = totalAmount - invoiceDiscount
                                                  |
                         (4) Luu Invoice (status=PAID) + InvoiceItems
                                                  |
[Client] <--- InvoiceResponse (ma HD, chi nhanh, items, tong tien...)
```

### 4. Luồng Hủy Hóa Đơn & Hoàn Kho
```
[ADMIN] --- PATCH /api/invoices/{id}/cancel
                          |
               [InvoiceService.cancel()]
                          |
               (1) Kiem tra trang thai:
                   -> Da CANCELLED: nem BusinessException (422)
                   -> Chua huy: tiep tuc
                          |
               (2) Voi moi InvoiceItem:
                   +-----------------------------------------------+
                   | Tim inventory(productId, branchId)            |
                   |                                               |
                   | KHONG tim thay:                               |
                   |   -> Nem BusinessException (422)              |
                   |   -> Dam bao hoan kho day du, khong bo sot    |
                   |                                               |
                   | Tim thay:                                     |
                   |   inventory.qty += item.quantity (hoan kho)   |
                   +-----------------------------------------------+
                          |
               (3) Invoice.status = CANCELLED
                          |
[Admin] <--- InvoiceResponse voi status=CANCELLED
```

### 5. Luồng Xuất & Xem PDF Hóa Đơn
```
                    +-- Tai file ve may (download) --+
                    |   GET /api/invoices/{id}/pdf   |
[Client] ----------+                                 |
                    |   Xem truc tiep tren browser  |
                    +-- GET /api/invoices/{id}/pdf?inline=true --+
                                      |
                           [InvoiceController]
                                      |
                           [InvoiceService.getById()] <- Lay du lieu HD
                                      |
                           [InvoicePdfService.generateInvoicePdf()]
                                      |
                    +-------------------------------------------+
                    | Font: Arial (fonts/arial.ttf nhung)        |
                    |       Ho tro Unicode / tieng Viet day du   |
                    |                                           |
                    | Noi dung PDF A4:                          |
                    |  - Header: PNJ - HOA DON BAN HANG        |
                    |  - Thong tin: chi nhanh, nhan vien,       |
                    |               khach hang, ngay gio        |
                    |  - Bang san pham (STT, ma, SL, gia...)    |
                    |    Alternating row colors                  |
                    |  - Tong cong / Giam gia / Thanh tien      |
                    |  - Phuong thuc thanh toan + Footer        |
                    +-------------------------------------------+
                                      |
                    Content-Disposition: inline | attachment
                    Content-Type: application/pdf
                                      |
[Client] <--- byte[] PDF (hien thi hoac tai xuong)
```

### 6. Luồng Thống Kê & Báo Cáo
```
[ADMIN/PM] --- GET /api/statistics/summary?branchId=...&from=...&to=...
                              |
               [StatisticService.getSummary()]
                              |
       +----------------------+----------------------+
       |                                             |
[InvoiceRepository]                     [InvoiceItemRepository]
 sumRevenue(branchId, from, to,          findTopSellingProducts(InvoiceStatus.PAID)
            InvoiceStatus.PAID)          GROUP BY productCode, productName
 countPaid(branchId, from, to,           ORDER BY totalQty DESC
           InvoiceStatus.PAID)
       |                                             |
       +----------------------+----------------------+
                              |
              Tong hop: totalInvoices, totalRevenue,
                        totalProductsSold, netRevenue
                              |
[Client] <--- BusinessStatisticDto

Luu y: Query JPQL dung @Param("status") InvoiceStatus
        (khong dung string literal 'PAID') -- type-safe voi Hibernate.
```

---

## IV. CƠ CHẾ PHÂN QUYỀN (ROLE-BASED ACCESS CONTROL)

Hệ thống phân chia quyền lực chặt chẽ dựa trên 3 vai trò chính (`ADMIN`, `PRODUCT_MANAGER`, và `SALE_STAFF`). Cấu hình bảo mật được thiết lập ở mức **URL Endpoints** trong `SecurityConfig.java`.

### 1. Ma Trận Quyền Hạn (Authorization Matrix)

| Đường dẫn Endpoints (API) | Phương thức | Quyền hạn truy cập | Mục tiêu sử dụng |
| :--- | :--- | :--- | :--- |
| `/api/auth/**` | `POST` | **PUBLIC** | Đăng nhập, đăng ký, làm mới token |
| `/api/branches/**` | `GET` | **PUBLIC** | Xem danh sách chi nhánh (phục vụ đăng ký) |
| `/api/branches/**` | `POST, PUT, DELETE` | **ADMIN** | Quản lý toàn bộ chi nhánh |
| `/api/users/**` | `GET, POST, PUT, DELETE` | **ADMIN** | Tạo lập, sửa đổi tài khoản nhân viên |
| `/api/categories/**` | `GET` | **TẤT CẢ ROLES** | Tra cứu danh mục phục vụ bán hàng |
| `/api/categories/**` | `POST, PUT, DELETE` | **ADMIN**, **PRODUCT_MANAGER** | Thiết lập cấu trúc danh mục |
| `/api/materials/**` | `GET` | **TẤT CẢ ROLES** | Tra cứu thông tin nguyên vật liệu |
| `/api/materials/**` | `POST, PUT, DELETE` | **ADMIN**, **PRODUCT_MANAGER** | Cấu hình vật liệu (vàng 18k, 24k...) |
| `/api/products/**` | `GET` | **TẤT CẢ ROLES** | Tìm kiếm, xem giá, xem ảnh sản phẩm |
| `/api/products/{id}/images` | `POST` (multipart) | **ADMIN**, **PRODUCT_MANAGER** | Upload ảnh lên Cloudinary CDN |
| `/api/products/{id}/images/{imgId}` | `DELETE` | **ADMIN**, **PRODUCT_MANAGER** | Xóa ảnh khỏi DB & Cloudinary |
| `/api/products/**` | `POST, PUT, DELETE` | **ADMIN**, **PRODUCT_MANAGER** | Quản lý vòng đời sản phẩm |
| `/api/inventories/**` | `GET` | **TẤT CẢ ROLES** | Xem tồn kho phục vụ tư vấn khách hàng |
| `/api/inventories/**` | `POST, PUT` | **ADMIN**, **PRODUCT_MANAGER** | Điều chỉnh số lượng kho |
| `/api/invoices` | `POST` | **SALE_STAFF**, **ADMIN** | Lập hóa đơn tại quầy giao dịch |
| `/api/invoices/{id}/cancel` | `PATCH` | **ADMIN**, **SALE_STAFF** | Hủy hóa đơn & hoàn kho tự động |
| `/api/invoices/{id}/pdf` | `GET` | **TẤT CẢ ROLES** | Tải xuống hoặc xem PDF hóa đơn A4 |
| `/api/invoices/**` | `GET` | **TẤT CẢ ROLES** | Tra cứu lịch sử hóa đơn |
| `/api/statistics/**` | `GET` | **ADMIN**, **PRODUCT_MANAGER** | Xem báo cáo doanh thu toàn hệ thống |

### 2. Tóm tắt vai trò

| Vai trò | Phạm vi quyền |
| :--- | :--- |
| **ADMIN** | Toàn quyền hệ thống: quản lý người dùng, chi nhánh, sản phẩm, hóa đơn, thống kê |
| **PRODUCT_MANAGER** | Quản lý danh mục, sản phẩm, ảnh (Cloudinary), tồn kho, thống kê — Không quản lý user/branch |
| **SALE_STAFF** | Chỉ đọc thông tin sản phẩm/tồn kho; Lập hóa đơn bán hàng; Tra cứu & in/xem PDF |
