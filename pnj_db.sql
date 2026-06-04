-- MySQL dump 10.13  Distrib 8.0.39, for Win64 (x86_64)
--
-- Host: localhost    Database: pnj_db
-- ------------------------------------------------------
-- Server version	8.0.39

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `branches`
--

DROP TABLE IF EXISTS `branches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `branches` (
  `id` varchar(255) NOT NULL,
  `active` bit(1) DEFAULT NULL,
  `address` text,
  `branch_code` varchar(50) NOT NULL,
  `branch_name` varchar(150) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `latitude` double DEFAULT NULL,
  `longitude` double DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKaqmyw20ht3aku27r3oorfaw43` (`branch_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `branches`
--

LOCK TABLES `branches` WRITE;
/*!40000 ALTER TABLE `branches` DISABLE KEYS */;
INSERT INTO `branches` VALUES ('15b15c0b-539d-11f1-a4e1-00155d804b52',_binary '','170 Phan Đăng Lưu','CN001','PNJ Trụ sở chính','2026-05-19 23:09:16.000000','02839951703','2026-05-27 23:42:51.880498',10.8008565,106.682098),('15b161b8-539d-11f1-a4e1-00155d804b52',_binary '','338 Phan Đình Phùng','CN002','Cửa Hàng PNJ 338 Phan Đình Phùng','2026-05-19 23:09:16.000000','02838218595','2026-05-27 23:42:08.346259',21.5873786,105.840539),('15b163de-539d-11f1-a4e1-00155d804b52',_binary '\0','45 Hàng Bạc, Phường Hàng Bạc, Quận Hoàn Kiếm, Hà Nội','CN003','PNJ Hoàn Kiếm','2026-05-19 23:09:16.000000','02439260124','2026-05-27 23:36:12.056041',NULL,NULL),('a5856b5c-223f-4673-bce4-5cd284d8ad6c',_binary '','Số 30 đường Quán Thánh','CN004','Trung Tâm Kim Hoàn PNJ 30 Quán Thánh','2026-05-27 23:40:12.108018','02839951788','2026-05-27 23:40:12.108018',16.2618755,108.0583978);
/*!40000 ALTER TABLE `branches` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` varchar(255) NOT NULL,
  `active` bit(1) DEFAULT NULL,
  `category_code` varchar(50) NOT NULL,
  `category_name` varchar(100) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `description` text,
  `updated_at` datetime(6) DEFAULT NULL,
  `parent_id` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKnlpgtwnjemauka107sqc4jf0x` (`category_code`),
  KEY `FKsaok720gsu4u2wrgbk10b5n8d` (`parent_id`),
  CONSTRAINT `FKsaok720gsu4u2wrgbk10b5n8d` FOREIGN KEY (`parent_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES ('3448d1ce-d9e7-499f-a76c-161a41e21d06',_binary '','CAT517921','Nhẫn','2026-05-27 16:52:55.432927','Các sản phẩm nhẫn thời trang, nhẫn cưới, nhẫn kim cương, nhẫn vàng,...','2026-05-27 16:52:55.432927',NULL),('b9547fa1-8b4e-46fa-8bed-30728c3387ef',_binary '','CAT777478','Nhẫn Cầu hôn','2026-05-27 16:56:25.430539','Các mẫu nhẫn cầu hôn, nhẫn đính hôn với thiết kế sang trọng, tinh tế và ý nghĩa.','2026-06-04 21:56:38.838262','3448d1ce-d9e7-499f-a76c-161a41e21d06'),('b983e6d3-ab18-4c2e-b262-1a31429e5773',_binary '','CAT576779','Dây chuyền','2026-05-27 16:53:56.909084','Các mẫu dây chuyền trang sức, có thể kết hợp cùng mặt dây hoặc sử dụng riêng','2026-05-27 16:53:56.909084',NULL),('d9da14ae-b234-42b3-9fa6-029b47f89494',_binary '','CAT852365','Đồng hồ Kim cương','2026-05-27 16:57:38.760130','Các mẫu đồng hồ cao cấp được đính kim cương hoặc thiết kế theo phong cách sang trọng.','2026-05-27 16:57:38.760130',NULL),('f5a8131f-cc9e-428c-9611-806cf284ac98',_binary '','CAT839537','Dây chuyền Vàng','2026-05-27 16:57:28.065851','Các mẫu dây chuyền làm từ vàng, phù hợp sử dụng hằng ngày, làm quà tặng hoặc tích trữ.','2026-05-27 16:57:28.065851',NULL),('f630ae2a-0e3c-4060-9440-a3fd13d86285',_binary '','CAT638680','Nhẫn Kim cương','2026-05-27 16:54:30.846646','Các mẫu nhẫn được gắn kim cương, phù hợp làm trang sức cao cấp, quà tặng hoặc nhẫn đính hôn.','2026-05-27 16:56:07.837967','3448d1ce-d9e7-499f-a76c-161a41e21d06');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `inventories`
--

DROP TABLE IF EXISTS `inventories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `inventories` (
  `id` varchar(255) NOT NULL,
  `min_quantity` int DEFAULT NULL,
  `quantity` int NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `branch_id` varchar(255) NOT NULL,
  `product_variant_id` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK2kk7qd2c3uqbfmpj79xmdavts` (`product_variant_id`,`branch_id`),
  KEY `FKgs563w23gys2co425wraxaj1o` (`branch_id`),
  CONSTRAINT `FKgs563w23gys2co425wraxaj1o` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`),
  CONSTRAINT `FKk9fehcjyy8n1vxpalf5c3wo72` FOREIGN KEY (`product_variant_id`) REFERENCES `product_variants` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `inventories`
--

LOCK TABLES `inventories` WRITE;
/*!40000 ALTER TABLE `inventories` DISABLE KEYS */;
INSERT INTO `inventories` VALUES ('10c1ec64-7b00-4be2-b6ac-2850acb994fe',5,10,'2026-06-04 22:42:00.052049','15b15c0b-539d-11f1-a4e1-00155d804b52','902ee1aa-87da-4157-b65e-93fc3e86b96c'),('6025b4c0-57f3-448d-aa1d-a4a71bbf4e4d',5,3,'2026-06-04 22:42:53.129150','15b15c0b-539d-11f1-a4e1-00155d804b52','b8ff6a69-dc59-40bc-96fc-8eba88640fd1'),('62dd2b9f-7708-4091-b59a-02950c595133',5,13,'2026-06-04 21:39:40.455433','15b15c0b-539d-11f1-a4e1-00155d804b52','aa603df5-793f-482a-bd87-392ba2c1ce0c'),('87b4da80-7dde-4869-9778-75d870a9602a',5,10,'2026-05-27 22:56:16.290167','15b161b8-539d-11f1-a4e1-00155d804b52','14c245b7-ddd2-4d61-a15e-07269782627c'),('a5bc4020-0e73-46fa-ab33-746012f404cf',5,3,'2026-06-04 21:39:55.072783','15b161b8-539d-11f1-a4e1-00155d804b52','aa603df5-793f-482a-bd87-392ba2c1ce0c');
/*!40000 ALTER TABLE `inventories` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `invoice_items`
--

DROP TABLE IF EXISTS `invoice_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `invoice_items` (
  `id` varchar(255) NOT NULL,
  `discount_amount` decimal(18,2) DEFAULT NULL,
  `line_total` decimal(18,2) NOT NULL,
  `product_code` varchar(50) NOT NULL,
  `product_name` varchar(200) NOT NULL,
  `quantity` int NOT NULL,
  `selling_price` decimal(18,2) NOT NULL,
  `invoice_id` varchar(255) NOT NULL,
  `product_variant_id` varchar(255) NOT NULL,
  `import_price` decimal(18,2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FK46ae0lhu1oqs7cv91fn6y9n7w` (`invoice_id`),
  KEY `FKhm091slixwhcpm5309l9l7dtk` (`product_variant_id`),
  CONSTRAINT `FK46ae0lhu1oqs7cv91fn6y9n7w` FOREIGN KEY (`invoice_id`) REFERENCES `invoices` (`id`),
  CONSTRAINT `FKhm091slixwhcpm5309l9l7dtk` FOREIGN KEY (`product_variant_id`) REFERENCES `product_variants` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoice_items`
--

LOCK TABLES `invoice_items` WRITE;
/*!40000 ALTER TABLE `invoice_items` DISABLE KEYS */;
INSERT INTO `invoice_items` VALUES ('56a74285-5e13-4376-8995-0929a62a5354',0.00,6551000.00,'PRD196039-2','Dây chuyền nam Vàng Trắng - 55',1,6551000.00,'ca051aa2-681e-41b7-ba86-8bfa6f743982','b8ff6a69-dc59-40bc-96fc-8eba88640fd1',0.00);
/*!40000 ALTER TABLE `invoice_items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `invoices`
--

DROP TABLE IF EXISTS `invoices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `invoices` (
  `id` varchar(255) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `customer_name` varchar(100) DEFAULT NULL,
  `customer_phone` varchar(20) DEFAULT NULL,
  `discount_amount` decimal(18,2) DEFAULT NULL,
  `final_amount` decimal(18,2) NOT NULL,
  `invoice_code` varchar(50) NOT NULL,
  `payment_method` enum('BANK_TRANSFER','CARD','CASH','E_WALLET') NOT NULL,
  `status` enum('CANCELLED','DRAFT','PAID') NOT NULL,
  `total_amount` decimal(18,2) NOT NULL,
  `branch_id` varchar(255) NOT NULL,
  `sale_staff_id` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK9yfpp5o7v861ie3702mnhm3hv` (`invoice_code`),
  KEY `FK2m7cj392b6vvvhw3ka3fknofh` (`branch_id`),
  KEY `FKf649o6cvpljwfibabpdo6avff` (`sale_staff_id`),
  CONSTRAINT `FK2m7cj392b6vvvhw3ka3fknofh` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`),
  CONSTRAINT `FKf649o6cvpljwfibabpdo6avff` FOREIGN KEY (`sale_staff_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `invoices`
--

LOCK TABLES `invoices` WRITE;
/*!40000 ALTER TABLE `invoices` DISABLE KEYS */;
INSERT INTO `invoices` VALUES ('ca051aa2-681e-41b7-ba86-8bfa6f743982','2026-06-04 22:42:53.129150','linhne','0987555672',100000.00,6451000.00,'INV-ABF785AE','CASH','PAID',6551000.00,'15b15c0b-539d-11f1-a4e1-00155d804b52','616fc8ff-9462-4269-8466-a18d0163d368');
/*!40000 ALTER TABLE `invoices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `materials`
--

DROP TABLE IF EXISTS `materials`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `materials` (
  `id` varchar(255) NOT NULL,
  `active` bit(1) DEFAULT NULL,
  `description` text,
  `material_code` varchar(50) NOT NULL,
  `material_name` varchar(100) NOT NULL,
  `type` enum('COLOR','GOLD_AGE','MATERIAL','PURITY') NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK8tqe18irmwnlkgfrc3mqa2pn` (`material_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `materials`
--

LOCK TABLES `materials` WRITE;
/*!40000 ALTER TABLE `materials` DISABLE KEYS */;
INSERT INTO `materials` VALUES ('17bc5c95-9dc6-4ff0-b729-c2cd77352712',_binary '','','MAT563061','SA','PURITY'),('1aae8753-3d86-4392-ac4c-1ec86d6296e3',_binary '','','MAT430981','Vàng + Trắng','COLOR'),('1d046758-2380-42c9-aeee-8a4ab4a90f9c',_binary '','','MAT416159','Trắng','COLOR'),('25f76104-9cf6-429c-9b9b-a1c83b47708a',_binary '','','MAT422479','Vàng','COLOR'),('29b47e7f-59bc-40b0-87a8-0aa4b092d5b4',_binary '','','MAT403544','Bạch kim','MATERIAL'),('2e26b584-60ef-41b0-ab84-c66c3cdd01fc',_binary '','','MAT393978','Vàng','MATERIAL'),('4bb1ec4d-949d-4e28-a173-3889794b2a53',_binary '','','MAT439866','Hồng + Trắng','COLOR'),('559190a3-2d88-4b81-a5bc-57cedd9a5ed9',_binary '','','MAT459109','Vàng 14K','GOLD_AGE'),('84dcd341-1c92-45a0-bbd0-91604ca58c28',_binary '','','MAT471951','Vàng 18K','GOLD_AGE'),('d02aa394-4f25-4540-abc0-7988efeb7d05',_binary '','','MAT539695','SI1','PURITY'),('d2de6613-6d49-44cc-9538-35619244b3f1',_binary '','','MAT480589','Vàng 10K','GOLD_AGE'),('e58f57a3-382e-45f0-b181-b54301ae1fdc',_binary '','','MAT557245','VS1','PURITY'),('fda73acc-3f65-49ce-9536-e863261b4175',_binary '','','MAT448141','Hồng','COLOR'),('fdf09770-cd7b-4bc7-a477-ed8422c85c51',_binary '','','MAT549845','VS2','PURITY');
/*!40000 ALTER TABLE `materials` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_images`
--

DROP TABLE IF EXISTS `product_images`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_images` (
  `id` varchar(255) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `image_url` varchar(255) NOT NULL,
  `main_image` bit(1) DEFAULT NULL,
  `public_id` varchar(255) DEFAULT NULL,
  `sort_order` int DEFAULT NULL,
  `product_id` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `FKqnq71xsohugpqwf3c9gxmsuy` (`product_id`),
  CONSTRAINT `FKqnq71xsohugpqwf3c9gxmsuy` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_images`
--

LOCK TABLES `product_images` WRITE;
/*!40000 ALTER TABLE `product_images` DISABLE KEYS */;
INSERT INTO `product_images` VALUES ('1c346d42-b3a7-4140-b18c-425e498d5d79','2026-05-27 22:55:34.524314','https://res.cloudinary.com/dtcp9yefv/image/upload/v1779897334/pnj/products/zhhfbbdnnl6aqqekvzpv.png',_binary '','pnj/products/zhhfbbdnnl6aqqekvzpv',NULL,'eed0616f-9b94-47d1-8f53-8748b2ef9e96'),('79f44c3a-58dd-42c2-8ebd-948d6c95288c','2026-05-27 22:55:37.303637','https://res.cloudinary.com/dtcp9yefv/image/upload/v1779897336/pnj/products/kddgzl6nsfugpdvpfdgd.png',_binary '\0','pnj/products/kddgzl6nsfugpdvpfdgd',NULL,'eed0616f-9b94-47d1-8f53-8748b2ef9e96'),('7bbf399e-3b98-4031-941d-d5288501309c','2026-05-27 22:55:43.649092','https://res.cloudinary.com/dtcp9yefv/image/upload/v1779897343/pnj/products/tto99m8dzsjvpowothvw.jpg',_binary '\0','pnj/products/tto99m8dzsjvpowothvw',NULL,'eed0616f-9b94-47d1-8f53-8748b2ef9e96'),('8d61b3e3-0908-43e1-a4f7-8ba4e4de76a0','2026-06-04 22:40:42.136489','https://res.cloudinary.com/dtcp9yefv/image/upload/v1780587641/pnj/products/yh7l4lxgpsxhcykaolwq.png',_binary '\0','pnj/products/yh7l4lxgpsxhcykaolwq',NULL,'f27935f2-d94f-447e-a218-55792a01d0c0'),('a9985cbc-f812-4734-9c2f-51625754373d','2026-06-04 22:40:42.879218','https://res.cloudinary.com/dtcp9yefv/image/upload/v1780587642/pnj/products/b3fnbtnoxvbfzzxexbv9.png',_binary '\0','pnj/products/b3fnbtnoxvbfzzxexbv9',NULL,'f27935f2-d94f-447e-a218-55792a01d0c0'),('c0fdabe0-cb98-4c60-bc0b-615778a3252a','2026-05-27 22:55:40.270576','https://res.cloudinary.com/dtcp9yefv/image/upload/v1779897340/pnj/products/niafop7lbpueihmyig4n.png',_binary '\0','pnj/products/niafop7lbpueihmyig4n',NULL,'eed0616f-9b94-47d1-8f53-8748b2ef9e96'),('e4bf7caf-0fdd-4c9d-9941-739362dc0b2f','2026-06-04 22:40:40.815179','https://res.cloudinary.com/dtcp9yefv/image/upload/v1780587639/pnj/products/m3ctix9rwmdqovxqoczo.png',_binary '','pnj/products/m3ctix9rwmdqovxqoczo',NULL,'f27935f2-d94f-447e-a218-55792a01d0c0');
/*!40000 ALTER TABLE `product_images` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `product_variants`
--

DROP TABLE IF EXISTS `product_variants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `product_variants` (
  `id` varchar(255) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `discount_price` decimal(18,2) DEFAULT NULL,
  `import_price` decimal(18,2) NOT NULL,
  `selling_price` decimal(18,2) NOT NULL,
  `size` varchar(50) NOT NULL,
  `sku_code` varchar(100) NOT NULL,
  `total_stock` int NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `weight` decimal(10,2) DEFAULT NULL,
  `weight_unit` varchar(20) DEFAULT NULL,
  `product_id` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK689dpvm8q6yb476ron1ums0xd` (`sku_code`),
  KEY `FKosqitn4s405cynmhb87lkvuau` (`product_id`),
  CONSTRAINT `FKosqitn4s405cynmhb87lkvuau` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `product_variants`
--

LOCK TABLES `product_variants` WRITE;
/*!40000 ALTER TABLE `product_variants` DISABLE KEYS */;
INSERT INTO `product_variants` VALUES ('14c245b7-ddd2-4d61-a15e-07269782627c','2026-05-27 22:55:25.976567',NULL,0.00,12841000.00,'16','PRD196038-2',0,'2026-05-27 22:55:25.976567',7.50,'Chỉ','eed0616f-9b94-47d1-8f53-8748b2ef9e96'),('902ee1aa-87da-4157-b65e-93fc3e86b96c','2026-06-04 22:40:37.101101',NULL,5010000.00,6210000.00,'50','PRD196039-1',0,'2026-06-04 22:41:12.052014',1.00,'Chỉ','f27935f2-d94f-447e-a218-55792a01d0c0'),('aa603df5-793f-482a-bd87-392ba2c1ce0c','2026-05-27 22:55:25.976567',NULL,0.00,13174000.00,'15','SKU196038',0,'2026-05-27 22:55:25.976567',7.50,'Chỉ','eed0616f-9b94-47d1-8f53-8748b2ef9e96'),('b8ff6a69-dc59-40bc-96fc-8eba88640fd1','2026-06-04 22:41:12.052014',NULL,5550999.00,6551000.00,'55','PRD196039-2',0,'2026-06-04 22:41:12.052014',0.00,'Chỉ','f27935f2-d94f-447e-a218-55792a01d0c0');
/*!40000 ALTER TABLE `product_variants` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `products`
--

DROP TABLE IF EXISTS `products`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `products` (
  `id` varchar(255) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `description` text,
  `gender` varchar(20) DEFAULT NULL,
  `product_code` varchar(50) NOT NULL,
  `product_name` varchar(200) NOT NULL,
  `status` enum('ACTIVE','DISCONTINUED','INACTIVE') NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `category_id` varchar(255) NOT NULL,
  `color_id` varchar(255) DEFAULT NULL,
  `gold_age_id` varchar(255) DEFAULT NULL,
  `material_id` varchar(255) DEFAULT NULL,
  `purity_id` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UK922x4t23nx64422orei4meb2y` (`product_code`),
  KEY `FKog2rp4qthbtt2lfyhfo32lsw9` (`category_id`),
  KEY `FK5lj2ljqtpvtr2tlkixy94dxf2` (`color_id`),
  KEY `FKkspo42f7jb9bwtdarc0nfy63f` (`gold_age_id`),
  KEY `FKj2d4f35svu15l83nru8t5k593` (`material_id`),
  KEY `FKkjhn5olwxfum9583kyto10hof` (`purity_id`),
  CONSTRAINT `FK5lj2ljqtpvtr2tlkixy94dxf2` FOREIGN KEY (`color_id`) REFERENCES `materials` (`id`),
  CONSTRAINT `FKj2d4f35svu15l83nru8t5k593` FOREIGN KEY (`material_id`) REFERENCES `materials` (`id`),
  CONSTRAINT `FKkjhn5olwxfum9583kyto10hof` FOREIGN KEY (`purity_id`) REFERENCES `materials` (`id`),
  CONSTRAINT `FKkspo42f7jb9bwtdarc0nfy63f` FOREIGN KEY (`gold_age_id`) REFERENCES `materials` (`id`),
  CONSTRAINT `FKog2rp4qthbtt2lfyhfo32lsw9` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `products`
--

LOCK TABLES `products` WRITE;
/*!40000 ALTER TABLE `products` DISABLE KEYS */;
INSERT INTO `products` VALUES ('eed0616f-9b94-47d1-8f53-8748b2ef9e96','2026-05-27 22:55:25.975572','Vượt qua hành trình mài giũa dưới bàn tay của các nghệ nhân, kim cương gắn liền với biểu tượng của tình yêu thủy chung, son sắt. Với sắc vàng chuẩn mực 18K rực rỡ cùng vẻ đẹp lấp lánh và tinh khiết của kim cương, PNJ mang đến nhẫn cưới hiện đại nhưng vẫn giữ được nét truyền thống vốn có.','UNISEX','PRD196038','Nhẫn cưới nam Kim cương','ACTIVE','2026-05-27 22:55:25.975572','3448d1ce-d9e7-499f-a76c-161a41e21d06','1d046758-2380-42c9-aeee-8a4ab4a90f9c','84dcd341-1c92-45a0-bbd0-91604ca58c28','2e26b584-60ef-41b0-ab84-c66c3cdd01fc',NULL),('f27935f2-d94f-447e-a218-55792a01d0c0','2026-06-04 22:40:37.101101','Bằng việc kết hợp chất liệu Vàng Ý 75% (18K) cùng thiết kế tinh tế, sợi dây chuyền vàng MANCODE by PNJ chính là điểm nhấn nổi bật, tô điểm thêm vẻ đẹp thanh lịch và nam tính cho phái mạnh. Dây đeo chắc chắn thích hợp với những bộ trang phục tối giản, đồng thời tạo điểm nhìn cân bằng với các phụ kiện khác.\n\nDù diện lên bộ cánh dạ tiệc hay đơn giản là oufit thường ngày, chiếc dây chuyền sẽ tạo điểm nhấn tuyệt đối cho bộ outfit và khơi gợi ánh nhìn xung quanh.','UNISEX','PRD196039','Dây chuyền nam Vàng Trắng','ACTIVE','2026-06-04 22:41:12.048017','f5a8131f-cc9e-428c-9611-806cf284ac98','1aae8753-3d86-4392-ac4c-1ec86d6296e3','84dcd341-1c92-45a0-bbd0-91604ca58c28','2e26b584-60ef-41b0-ab84-c66c3cdd01fc',NULL);
/*!40000 ALTER TABLE `products` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `refresh_tokens`
--

DROP TABLE IF EXISTS `refresh_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `refresh_tokens` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `expiry_date` datetime(6) NOT NULL,
  `token` varchar(100) NOT NULL,
  `user_id` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKghpmfn23vmxfu3spu3lfg4r2d` (`token`),
  UNIQUE KEY `UK7tdcd6ab5wsgoudnvj7xf1b7l` (`user_id`),
  CONSTRAINT `FK1lih5y2npsf8u5o3vhdb9y0os` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `refresh_tokens`
--

LOCK TABLES `refresh_tokens` WRITE;
/*!40000 ALTER TABLE `refresh_tokens` DISABLE KEYS */;
INSERT INTO `refresh_tokens` VALUES (18,'2026-06-11 15:13:27.333119','a194b74f-1437-4ace-8020-d2a01d4e9b94','616fc8ff-9462-4269-8466-a18d0163d368');
/*!40000 ALTER TABLE `refresh_tokens` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` varchar(255) NOT NULL,
  `created_at` datetime(6) DEFAULT NULL,
  `email` varchar(100) DEFAULT NULL,
  `full_name` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `role` enum('ADMIN','PRODUCT_MANAGER','SALE_STAFF') NOT NULL,
  `status` enum('ACTIVE','INACTIVE','LOCKED') NOT NULL,
  `updated_at` datetime(6) DEFAULT NULL,
  `username` varchar(50) NOT NULL,
  `branch_id` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UKr43af9ap4edm43mmtq01oddj6` (`username`),
  UNIQUE KEY `UK6dotkott2kjsp8vw4d0m25fb7` (`email`),
  KEY `FK9o70sp9ku40077y38fk4wieyk` (`branch_id`),
  CONSTRAINT `FK9o70sp9ku40077y38fk4wieyk` FOREIGN KEY (`branch_id`) REFERENCES `branches` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES ('616fc8ff-9462-4269-8466-a18d0163d368','2026-05-19 23:13:12.559285','baongoc04@gmail.com','Phạm Bảo Ngọc','$2a$10$huJbta8dlXG3fFqhZq12B.VvbsGIdJPakYom81wuMzFqXKRHRhSqC','0987345127','ADMIN','ACTIVE','2026-06-04 22:13:42.188802','admin',NULL);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-06-04 23:13:14
