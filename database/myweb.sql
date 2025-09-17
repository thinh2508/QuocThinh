-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Sep 16, 2025 at 04:28 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.1.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `myweb`
--

-- --------------------------------------------------------

--
-- Table structure for table `accounts`
--

CREATE TABLE `accounts` (
  `id` int(11) NOT NULL,
  `account_id` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `password` varchar(255) DEFAULT NULL,
  `customer_id` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `role` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `accounts`
--

INSERT INTO `accounts` (`id`, `account_id`, `username`, `password`, `customer_id`, `role`) VALUES
(1, 'A000000', 'admin', '$2a$10$cqvThn22H4TJVKjwYMdFzeGU6Sm90oEbKCUalUjj971SbXuN2bciC', 'C000000', 'admin'),
(2, 'A081607', 'thinh', '$2a$10$z50SR5kF5LU3m.zK7fLZHOvJH1aOJJM3My7B34NAtRSaHsVBvsRRa', 'C964306', 'user'),
(3, 'A417262', 'hoangg', '$2a$10$Cg2R9WpUHzrXbbhlOFzTl.OLDUmsCeKHY7eTT/JV4pAOZx0RgkssG', 'C592975', 'user'),
(9, 'A815263', 'Lan', '$2a$10$38ZnDIrEP8nJQeyP9oF7.uoI7vQhfSwc3OQZTcxGY4kCMqzh4C6wi', 'C618802', 'user');

-- --------------------------------------------------------

--
-- Table structure for table `categories`
--

CREATE TABLE `categories` (
  `id` int(11) NOT NULL,
  `category_code` varchar(10) NOT NULL,
  `category_name` varchar(100) DEFAULT NULL,
  `description` varchar(500) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `categories`
--

INSERT INTO `categories` (`id`, `category_code`, `category_name`, `description`) VALUES
(1, 'CAT0001', 'ÁO NAM', ''),
(2, 'CAT0002', 'QUẦN NAM', ''),
(3, 'CAT0003', 'PHỤ KIỆN', '');

-- --------------------------------------------------------

--
-- Table structure for table `customers`
--

CREATE TABLE `customers` (
  `id` int(11) NOT NULL,
  `customer_id` varchar(10) NOT NULL,
  `customer_name` varchar(100) DEFAULT NULL,
  `gender` varchar(10) DEFAULT NULL,
  `birth_date` date DEFAULT NULL,
  `address` varchar(500) DEFAULT NULL,
  `phone_number` varchar(15) DEFAULT NULL,
  `email` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `customers`
--

INSERT INTO `customers` (`id`, `customer_id`, `customer_name`, `gender`, `birth_date`, `address`, `phone_number`, `email`) VALUES
(1, 'C000000', 'Administrator', 'Khác', '1990-01-01', 'System', '0999999999', 'admin@gmail.com'),
(2, 'C964306', 'Nguyễn Quốc', 'Nam', '2004-08-25', 'Hồ Chí Minh', '0562761224', 'nguyenquocthinh0844441172@gmail.com'),
(3, 'C592975', 'Trần Hoàng', 'Nam', '2002-10-18', 'Cần Thơ', '0234545787', 'quocthinh0562@gmail.com'),
(9, 'C618802', 'Ngọc Lan', 'Nữ', '2001-04-18', 'Hà Nội', '0864233433', 'khangt2508@gmail.com');

-- --------------------------------------------------------

--
-- Table structure for table `invoices`
--

CREATE TABLE `invoices` (
  `id` int(11) NOT NULL,
  `invoice_id` varchar(20) NOT NULL,
  `total_amount` float DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `status` varchar(20) DEFAULT NULL,
  `customer_id` varchar(10) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `invoices`
--

INSERT INTO `invoices` (`id`, `invoice_id`, `total_amount`, `created_at`, `status`, `customer_id`) VALUES
(1, 'INV1757773035450', 320000, '2025-09-13 21:17:15', 'UNPAID', 'C964306'),
(2, 'INV1757773602944', 320000, '2025-09-13 21:26:42', 'UNPAID', 'C964306'),
(3, 'INV1757777272317', 250000, '2025-09-13 22:27:52', 'UNPAID', 'C592975'),
(4, 'INV1757778615282', 500000, '2025-09-13 22:50:15', 'UNPAID', 'C964306'),
(5, 'INV1757779198361', 800000, '2025-09-13 22:59:58', 'UNPAID', 'C592975'),
(6, 'INV1757779747862', 450000, '2025-09-13 23:09:07', 'UNPAID', 'C964306'),
(7, 'INV1757780554060', 320000, '2025-09-13 23:22:34', 'UNPAID', 'C592975'),
(8, 'INV1757781197390', 280000, '2025-09-13 23:33:17', 'UNPAID', 'C592975'),
(9, 'INV1757781640879', 65000, '2025-09-13 23:40:40', 'UNPAID', 'C964306'),
(10, 'INV1757940034952', 65000, '2025-09-15 19:40:34', 'UNPAID', 'C618802'),
(11, 'INV1757941420608', 500000, '2025-09-15 20:03:40', 'UNPAID', 'C618802'),
(12, 'INV1757944430393', 280000, '2025-09-15 20:53:50', 'UNPAID', 'C964306'),
(13, 'INV1757949644315', 450000, '2025-09-15 22:20:44', 'UNPAID', 'C618802'),
(14, 'INV1757953582539', 80000, '2025-09-15 23:26:22', 'UNPAID', 'C618802'),
(15, 'INV1758001912692', 400000, '2025-09-16 12:51:52', 'UNPAID', 'C618802');

-- --------------------------------------------------------

--
-- Table structure for table `invoice_details`
--

CREATE TABLE `invoice_details` (
  `product_id` varchar(10) NOT NULL,
  `invoice_id` varchar(20) NOT NULL,
  `quantity` int(11) DEFAULT 1,
  `unit_price` float DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `invoice_details`
--

INSERT INTO `invoice_details` (`product_id`, `invoice_id`, `quantity`, `unit_price`) VALUES
('SP0090XL', 'INV1757773035450', 1, 320000),
('SP007034', 'INV1757773602944', 1, 320000),
('SP0110XL', 'INV1757777272317', 1, 250000),
('SP0040L', 'INV1757778615282', 1, 500000),
('SP0030S', 'INV1757779198361', 2, 400000),
('SP012028', 'INV1757779747862', 1, 450000),
('SP0090S', 'INV1757780554060', 1, 320000),
('SP013030', 'INV1757781197390', 1, 280000),
('SP0100F', 'INV1757781640879', 1, 65000),
('SP0140F', 'INV1757940034952', 1, 65000),
('SP0160S', 'INV1757941420608', 1, 500000),
('SP013031', 'INV1757944430393', 1, 280000),
('SP012031', 'INV1757949644315', 1, 450000),
('SP0080F', 'INV1757953582539', 1, 80000),
('SP0030L', 'INV1758001912692', 1, 400000);

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `order_id` varchar(20) NOT NULL,
  `customer_id` varchar(10) NOT NULL,
  `order_date` datetime NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `shipping_fee` decimal(10,2) NOT NULL DEFAULT 30000.00,
  `status` varchar(50) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `phone_number` varchar(20) NOT NULL,
  `address` text NOT NULL,
  `payment_method` varchar(50) NOT NULL,
  `note` text DEFAULT NULL,
  `is_confirmed` tinyint(1) DEFAULT 0,
  `voucher_code` varchar(20) DEFAULT NULL,
  `discount_amount` decimal(10,2) DEFAULT 0.00,
  `expected_delivery` datetime DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  `cancel_reason` varchar(255) DEFAULT NULL,
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`order_id`, `customer_id`, `order_date`, `total_amount`, `shipping_fee`, `status`, `full_name`, `phone_number`, `address`, `payment_method`, `note`, `is_confirmed`, `voucher_code`, `discount_amount`, `expected_delivery`, `completed_at`, `cancel_reason`, `updated_at`) VALUES
('ORD1757773035430', 'C964306', '2025-09-13 21:17:15', 320000.00, 0.00, 'Đã nhận hàng', 'Nguyễn Quốc Thịnh', '0562761224', 'Hồ Chí Minh', 'cod', '', 1, NULL, 0.00, NULL, '2025-09-13 21:18:34', NULL, '2025-09-13 23:39:23'),
('ORD1757773602944', 'C964306', '2025-09-13 21:26:42', 320000.00, 0.00, 'Đã nhận hàng', 'Nguyễn Quốc Thịnh', '0562761224', 'Hồ Chí Minh', 'cod', '', 1, NULL, 0.00, NULL, '2025-09-13 22:27:38', NULL, '2025-09-13 23:39:23'),
('ORD1757777272301', 'C592975', '2025-09-13 22:27:52', 250000.00, 0.00, 'Đã xác nhận', 'Trần Hoàng', '0234545787', 'Cần Thơ', 'cod', '', 1, NULL, 0.00, NULL, NULL, NULL, '2025-09-13 23:37:49'),
('ORD1757778615272', 'C964306', '2025-09-13 22:50:15', 500000.00, 0.00, 'Đã nhận hàng', 'Nguyễn Quốc Thịnh', '0562761224', 'Hồ Chí Minh', 'cod', '', 1, NULL, 0.00, NULL, '2025-09-13 23:03:12', NULL, '2025-09-13 23:39:23'),
('ORD1757779198361', 'C592975', '2025-09-13 22:59:58', 800000.00, 0.00, 'Đã nhận hàng', 'Trần Hoàng', '0234545787', 'Cần Thơ', 'cod', '', 1, NULL, 0.00, NULL, '2025-09-13 23:03:14', NULL, '2025-09-13 23:37:49'),
('ORD1757779747858', 'C964306', '2025-09-13 23:09:07', 450000.00, 0.00, 'Đã nhận hàng', 'Nguyễn Quốc Thịnh', '0562761224', 'Hồ Chí Minh', 'cod', '', 1, NULL, 0.00, NULL, '2025-09-13 23:34:08', NULL, '2025-09-13 23:39:23'),
('ORD1757780554052', 'C592975', '2025-09-13 23:22:34', 320000.00, 0.00, 'Đã nhận hàng', 'Tráº§n HoÃ ng', '0234545787', 'Cần Thơ', 'cod', '', 1, NULL, 0.00, NULL, '2025-09-13 23:34:09', NULL, '2025-09-13 23:37:49'),
('ORD1757781197374', 'C592975', '2025-09-13 23:33:17', 280000.00, 0.00, 'Đã nhận hàng', 'Trần Hoàng', '0234545787', 'Cần Thơ', 'cod', '', 1, NULL, 0.00, NULL, '2025-09-13 23:34:10', NULL, '2025-09-13 23:34:10'),
('ORD1757781640879', 'C964306', '2025-09-13 23:40:40', 65000.00, 0.00, 'Đã giao hàng', 'Nguyễn Quốc Thịnh', '0562761224', 'Hồ Chí Minh', 'cod', '', 1, NULL, 0.00, NULL, NULL, NULL, '2025-09-15 19:03:41'),
('ORD1757940034938', 'C618802', '2025-09-15 19:40:34', 65000.00, 0.00, 'Đã nhận hàng', 'Ngọc Lan', '0864233433', 'Hà Nội', 'cod', '', 1, NULL, 0.00, NULL, '2025-09-15 19:47:38', NULL, '2025-09-15 19:47:38'),
('ORD1757941420608', 'C618802', '2025-09-15 20:03:40', 500000.00, 0.00, 'Đã nhận hàng', 'Ngọc Lan', '0864233433', 'Hà Nội', 'cod', '', 1, NULL, 0.00, NULL, '2025-09-15 20:04:23', NULL, '2025-09-15 20:04:23'),
('ORD1757944430388', 'C964306', '2025-09-15 20:53:50', 280000.00, 0.00, 'Đã nhận hàng', 'Nguyễn Quốc Thịnh', '0562761224', 'Hồ Chí Minh', 'cod', '', 1, NULL, 0.00, NULL, '2025-09-15 20:54:35', NULL, '2025-09-15 20:54:35'),
('ORD1757949644252', 'C618802', '2025-09-15 22:20:44', 450000.00, 0.00, 'Đã nhận hàng', 'Ngọc Lan', '0864233433', 'Hà Nội', 'cod', '', 1, NULL, 0.00, NULL, '2025-09-16 12:52:31', NULL, '2025-09-16 12:52:31'),
('ORD1757953582539', 'C618802', '2025-09-15 23:26:22', 80000.00, 0.00, 'Đã nhận hàng', 'Ngọc Lan', '0864233433', 'Hà Nội', 'cod', '', 1, NULL, 0.00, NULL, '2025-09-16 12:52:32', NULL, '2025-09-16 12:52:32'),
('ORD1758001912689', 'C618802', '2025-09-16 12:51:52', 400000.00, 0.00, 'Đã hủy', 'Ngọc Lan', '0864233433', 'Hà Nội', 'cod', '', 0, NULL, 0.00, NULL, NULL, 'Đổi ý, không muốn mua nữa', '2025-09-16 12:54:16');

--
-- Triggers `orders`
--
DELIMITER $$
CREATE TRIGGER `trg_orders_after_update_status` AFTER UPDATE ON `orders` FOR EACH ROW BEGIN
  IF (LOWER(NEW.status) IN ('đã hủy','da huy','canceled','cancelled'))
     AND NOT (LOWER(OLD.status) IN ('đã hủy','da huy','canceled','cancelled')) THEN
    UPDATE products p
    JOIN order_details od
      ON od.product_id = p.product_id
     AND od.order_id = NEW.order_id
    SET p.stock_quantity = p.stock_quantity + od.quantity;
  END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `order_details`
--

CREATE TABLE `order_details` (
  `id` int(11) NOT NULL,
  `order_id` varchar(20) NOT NULL,
  `product_id` varchar(10) NOT NULL,
  `size` varchar(10) NOT NULL,
  `quantity` int(11) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `total_price` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_details`
--

INSERT INTO `order_details` (`id`, `order_id`, `product_id`, `size`, `quantity`, `price`, `total_price`) VALUES
(1, 'ORD1757773035430', 'SP0090XL', 'M', 1, 320000.00, 320000.00),
(2, 'ORD1757773602944', 'SP007034', '31', 1, 320000.00, 320000.00),
(3, 'ORD1757777272301', 'SP0110XL', 'S', 1, 250000.00, 250000.00),
(4, 'ORD1757778615272', 'SP0040L', 'L', 1, 500000.00, 500000.00),
(5, 'ORD1757779198361', 'SP0030S', 'S', 2, 400000.00, 800000.00),
(6, 'ORD1757779747858', 'SP012028', '28', 1, 450000.00, 450000.00),
(7, 'ORD1757780554052', 'SP0090S', 'S', 1, 320000.00, 320000.00),
(8, 'ORD1757781197374', 'SP013030', '30', 1, 280000.00, 280000.00),
(9, 'ORD1757781640879', 'SP0100F', 'Freesize', 1, 65000.00, 65000.00),
(10, 'ORD1757940034938', 'SP0140F', 'Freesize', 1, 65000.00, 65000.00),
(11, 'ORD1757941420608', 'SP0160S', 'S', 1, 500000.00, 500000.00),
(12, 'ORD1757944430388', 'SP013031', '31', 1, 280000.00, 280000.00),
(13, 'ORD1757949644252', 'SP012031', '31', 1, 450000.00, 450000.00),
(14, 'ORD1757953582539', 'SP0080F', 'Freesize', 1, 80000.00, 80000.00),
(15, 'ORD1758001912689', 'SP0030L', 'L', 1, 400000.00, 400000.00);

--
-- Triggers `order_details`
--
DELIMITER $$
CREATE TRIGGER `trg_od_after_delete` AFTER DELETE ON `order_details` FOR EACH ROW BEGIN
  UPDATE products
  SET stock_quantity = stock_quantity + OLD.quantity
  WHERE product_id = OLD.product_id;
END
$$
DELIMITER ;
DELIMITER $$
CREATE TRIGGER `trg_od_before_insert` BEFORE INSERT ON `order_details` FOR EACH ROW BEGIN
  DECLARE cur INT DEFAULT 0;

  /* Khóa và đọc tồn */
  SELECT stock_quantity INTO cur
  FROM products
  WHERE product_id = NEW.product_id
  FOR UPDATE;

  IF cur IS NULL THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'SKU không tồn tại';
  END IF;

  IF cur < NEW.quantity THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Không đủ tồn kho';
  END IF;

  UPDATE products
  SET stock_quantity = stock_quantity - NEW.quantity
  WHERE product_id = NEW.product_id;
END
$$
DELIMITER ;
DELIMITER $$
CREATE TRIGGER `trg_od_before_update` BEFORE UPDATE ON `order_details` FOR EACH ROW BEGIN
  DECLARE cur INT DEFAULT 0;
  DECLARE delta INT DEFAULT 0;

  /* Đổi sang SKU khác? */
  IF (OLD.product_id <> NEW.product_id) THEN
    /* Trả tồn SKU cũ */
    UPDATE products
    SET stock_quantity = stock_quantity + OLD.quantity
    WHERE product_id = OLD.product_id;

    /* Kiểm tra tồn SKU mới */
    SELECT stock_quantity INTO cur
    FROM products
    WHERE product_id = NEW.product_id
    FOR UPDATE;

    IF cur IS NULL THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'SKU mới không tồn tại';
    END IF;

    IF cur < NEW.quantity THEN
      SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Không đủ tồn kho cho SKU mới';
    END IF;

    /* Trừ tồn ở SKU mới */
    UPDATE products
    SET stock_quantity = stock_quantity - NEW.quantity
    WHERE product_id = NEW.product_id;

  ELSE
    /* Cùng SKU: trừ/cộng theo phần chênh lệch */
    SET delta = NEW.quantity - OLD.quantity;

    IF delta > 0 THEN
      SELECT stock_quantity INTO cur
      FROM products
      WHERE product_id = NEW.product_id
      FOR UPDATE;

      IF cur < delta THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Không đủ tồn kho';
      END IF;

      UPDATE products
      SET stock_quantity = stock_quantity - delta
      WHERE product_id = NEW.product_id;

    ELSEIF delta < 0 THEN
      UPDATE products
      SET stock_quantity = stock_quantity + (0 - delta)
      WHERE product_id = NEW.product_id;
    END IF;
  END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Table structure for table `products`
--

CREATE TABLE `products` (
  `id` int(11) NOT NULL,
  `product_id` varchar(10) NOT NULL,
  `product_name` varchar(100) DEFAULT NULL,
  `color` varchar(20) DEFAULT NULL,
  `size` varchar(50) DEFAULT NULL,
  `price` int(11) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `image` varchar(255) DEFAULT NULL,
  `category_code` varchar(10) NOT NULL,
  `is_hot` tinyint(1) DEFAULT 0,
  `is_new` tinyint(1) DEFAULT 0,
  `is_outsale` tinyint(1) NOT NULL DEFAULT 0,
  `stock_quantity` int(11) DEFAULT 0,
  `product_group` varchar(10) DEFAULT NULL,
  `is_main` tinyint(1) DEFAULT 0,
  `type_id` varchar(10) DEFAULT NULL,
  `is_deleted` tinyint(1) DEFAULT 0 COMMENT 'Soft delete: 0=Visible, 1=Hidden'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `products`
--

INSERT INTO `products` (`id`, `product_id`, `product_name`, `color`, `size`, `price`, `description`, `image`, `category_code`, `is_hot`, `is_new`, `is_outsale`, `stock_quantity`, `product_group`, `is_main`, `type_id`, `is_deleted`) VALUES
(1, 'SP0010S', 'Áo Thun', 'Đen', 'S', 240000, 'Áo thun phom cơ bản dễ mặc hằng ngày, chất cotton co giãn 4 chiều thấm hút tốt, bề mặt vải mịn tay và hạn chế bai dão sau nhiều lần giặt. Cổ bo gọn giữ form, đường may phẳng giúp mặc êm, không cộm. Dễ phối cùng quần jean/kaki hoặc layer với áo khoác cho cả đi làm lẫn đi chơi. Giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh và phơi nơi thoáng mát.', 'a2e9d374313a46039078ddae7c194bf4.jpg', 'CAT0001', 1, 0, 0, 20, 'SP001', 1, 'CAT0001004', 0),
(2, 'SP0010M', 'Áo Thun', 'Đen', 'M', 240000, 'Áo thun phom cơ bản dễ mặc hằng ngày, chất cotton co giãn 4 chiều thấm hút tốt, bề mặt vải mịn tay và hạn chế bai dão sau nhiều lần giặt. Cổ bo gọn giữ form, đường may phẳng giúp mặc êm, không cộm. Dễ phối cùng quần jean/kaki hoặc layer với áo khoác cho cả đi làm lẫn đi chơi. Giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh và phơi nơi thoáng mát.', 'a2e9d374313a46039078ddae7c194bf4.jpg', 'CAT0001', 1, 0, 0, 20, 'SP001', 0, 'CAT0001004', 0),
(3, 'SP0010L', 'Áo Thun', 'Đen', 'L', 240000, 'Áo thun phom cơ bản dễ mặc hằng ngày, chất cotton co giãn 4 chiều thấm hút tốt, bề mặt vải mịn tay và hạn chế bai dão sau nhiều lần giặt. Cổ bo gọn giữ form, đường may phẳng giúp mặc êm, không cộm. Dễ phối cùng quần jean/kaki hoặc layer với áo khoác cho cả đi làm lẫn đi chơi. Giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh và phơi nơi thoáng mát.', 'a2e9d374313a46039078ddae7c194bf4.jpg', 'CAT0001', 1, 0, 0, 20, 'SP001', 0, 'CAT0001004', 0),
(4, 'SP0010XL', 'Áo Thun', 'Đen', 'XL', 240000, 'Áo thun phom cơ bản dễ mặc hằng ngày, chất cotton co giãn 4 chiều thấm hút tốt, bề mặt vải mịn tay và hạn chế bai dão sau nhiều lần giặt. Cổ bo gọn giữ form, đường may phẳng giúp mặc êm, không cộm. Dễ phối cùng quần jean/kaki hoặc layer với áo khoác cho cả đi làm lẫn đi chơi. Giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh và phơi nơi thoáng mát.', 'a2e9d374313a46039078ddae7c194bf4.jpg', 'CAT0001', 1, 0, 0, 20, 'SP001', 0, 'CAT0001004', 0),
(5, 'SP0020S', 'Áo Polo', 'Nâu', 'S', 300000, 'Áo polo cổ dệt thanh lịch với bề mặt piqué thoáng khí, giữ dáng cổ đứng đẹp suốt ngày dài. Vải co giãn vừa đủ, ít nhăn, thân áo ôm gọn tôn vai ngực nhưng vẫn thoải mái vận động. Phù hợp nhiều hoàn cảnh: đi làm, gặp gỡ khách hàng hay dạo phố, dễ phối với quần tây/kaki/shorts. Bảo quản bằng cách giặt máy nhẹ, lộn trái, tránh sấy nhiệt cao để cổ và bo tay bền hơn.', '8a877c83891743838eeedc4e6785a885.jpg', 'CAT0001', 0, 1, 0, 10, 'SP002', 1, 'CAT0001001', 0),
(6, 'SP0020M', 'Áo Polo', 'Nâu', 'M', 300000, 'Áo polo cổ dệt thanh lịch với bề mặt piqué thoáng khí, giữ dáng cổ đứng đẹp suốt ngày dài. Vải co giãn vừa đủ, ít nhăn, thân áo ôm gọn tôn vai ngực nhưng vẫn thoải mái vận động. Phù hợp nhiều hoàn cảnh: đi làm, gặp gỡ khách hàng hay dạo phố, dễ phối với quần tây/kaki/shorts. Bảo quản bằng cách giặt máy nhẹ, lộn trái, tránh sấy nhiệt cao để cổ và bo tay bền hơn.', '8a877c83891743838eeedc4e6785a885.jpg', 'CAT0001', 0, 1, 0, 10, 'SP002', 0, 'CAT0001001', 0),
(7, 'SP0020L', 'Áo Polo', 'Nâu', 'L', 300000, 'Áo polo cổ dệt thanh lịch với bề mặt piqué thoáng khí, giữ dáng cổ đứng đẹp suốt ngày dài. Vải co giãn vừa đủ, ít nhăn, thân áo ôm gọn tôn vai ngực nhưng vẫn thoải mái vận động. Phù hợp nhiều hoàn cảnh: đi làm, gặp gỡ khách hàng hay dạo phố, dễ phối với quần tây/kaki/shorts. Bảo quản bằng cách giặt máy nhẹ, lộn trái, tránh sấy nhiệt cao để cổ và bo tay bền hơn.', '8a877c83891743838eeedc4e6785a885.jpg', 'CAT0001', 0, 1, 0, 10, 'SP002', 0, 'CAT0001001', 0),
(8, 'SP0020XL', 'Áo Polo', 'Nâu', 'XL', 300000, 'Áo polo cổ dệt thanh lịch với bề mặt piqué thoáng khí, giữ dáng cổ đứng đẹp suốt ngày dài. Vải co giãn vừa đủ, ít nhăn, thân áo ôm gọn tôn vai ngực nhưng vẫn thoải mái vận động. Phù hợp nhiều hoàn cảnh: đi làm, gặp gỡ khách hàng hay dạo phố, dễ phối với quần tây/kaki/shorts. Bảo quản bằng cách giặt máy nhẹ, lộn trái, tránh sấy nhiệt cao để cổ và bo tay bền hơn.', '8a877c83891743838eeedc4e6785a885.jpg', 'CAT0001', 0, 1, 0, 10, 'SP002', 0, 'CAT0001001', 0),
(9, 'SP0030S', 'Áo Khoác', 'Be', 'S', 400000, 'Áo khoác nhẹ đa dụng cho thời tiết mát hoặc phòng điều hòa, chất vải dày vừa chống gió nhẹ và giữ ấm tốt, bề mặt êm ít bám bụi. Khóa kéo/bấm mượt, túi tiện dụng và đường cắt may gọn giúp tổng thể đứng dáng, dễ layer với áo thun hoặc polo. Phù hợp đi làm, đi chơi, du lịch. Khuyến nghị giặt tay hoặc giặt máy với túi giặt ở chế độ nhẹ, không tẩy, phơi mát và tránh sấy nhiệt cao.', '0dc2e39485d84642804d534a2de58d03.jpg', 'CAT0001', 0, 0, 0, 18, 'SP003', 1, 'CAT0001003', 0),
(10, 'SP0030M', 'Áo Khoác', 'Be', 'M', 400000, 'Áo khoác nhẹ đa dụng cho thời tiết mát hoặc phòng điều hòa, chất vải dày vừa chống gió nhẹ và giữ ấm tốt, bề mặt êm ít bám bụi. Khóa kéo/bấm mượt, túi tiện dụng và đường cắt may gọn giúp tổng thể đứng dáng, dễ layer với áo thun hoặc polo. Phù hợp đi làm, đi chơi, du lịch. Khuyến nghị giặt tay hoặc giặt máy với túi giặt ở chế độ nhẹ, không tẩy, phơi mát và tránh sấy nhiệt cao.', '0dc2e39485d84642804d534a2de58d03.jpg', 'CAT0001', 0, 0, 0, 20, 'SP003', 0, 'CAT0001003', 0),
(11, 'SP0030L', 'Áo Khoác', 'Be', 'L', 400000, 'Áo khoác nhẹ đa dụng cho thời tiết mát hoặc phòng điều hòa, chất vải dày vừa chống gió nhẹ và giữ ấm tốt, bề mặt êm ít bám bụi. Khóa kéo/bấm mượt, túi tiện dụng và đường cắt may gọn giúp tổng thể đứng dáng, dễ layer với áo thun hoặc polo. Phù hợp đi làm, đi chơi, du lịch. Khuyến nghị giặt tay hoặc giặt máy với túi giặt ở chế độ nhẹ, không tẩy, phơi mát và tránh sấy nhiệt cao.', '0dc2e39485d84642804d534a2de58d03.jpg', 'CAT0001', 0, 0, 0, 20, 'SP003', 0, 'CAT0001003', 0),
(12, 'SP0030XL', 'Áo Khoác', 'Be', 'XL', 400000, 'Áo khoác nhẹ đa dụng cho thời tiết mát hoặc phòng điều hòa, chất vải dày vừa chống gió nhẹ và giữ ấm tốt, bề mặt êm ít bám bụi. Khóa kéo/bấm mượt, túi tiện dụng và đường cắt may gọn giúp tổng thể đứng dáng, dễ layer với áo thun hoặc polo. Phù hợp đi làm, đi chơi, du lịch. Khuyến nghị giặt tay hoặc giặt máy với túi giặt ở chế độ nhẹ, không tẩy, phơi mát và tránh sấy nhiệt cao.', '0dc2e39485d84642804d534a2de58d03.jpg', 'CAT0001', 0, 0, 0, 20, 'SP003', 0, 'CAT0001003', 0),
(13, 'SP0040S', 'Áo Sơ Mi', 'Xanh', 'S', 500000, 'Áo sơ mi phom gọn gàng, chất vải mịn mát (poplin/oxford) ít nhăn, rũ vừa phải giúp lên dáng lịch sự mà vẫn thoải mái. Cổ đứng form, đường may tinh gọn và nút bền màu, dễ phối cùng quần tây, kaki hoặc jean cho phong cách công sở lẫn smart–casual. Phù hợp làm việc, gặp đối tác hay đi cà phê cuối tuần. Giặt máy nhẹ, lộn trái, phơi mát và ủi ở nhiệt độ phù hợp chất liệu.', 'fa5460f9c69442f4a46e3fa764eede3c.jpg', 'CAT0001', 1, 0, 0, 20, 'SP004', 1, 'CAT0001005', 0),
(14, 'SP0040M', 'Áo Sơ Mi', 'Xanh', 'M', 500000, 'Áo sơ mi phom gọn gàng, chất vải mịn mát (poplin/oxford) ít nhăn, rũ vừa phải giúp lên dáng lịch sự mà vẫn thoải mái. Cổ đứng form, đường may tinh gọn và nút bền màu, dễ phối cùng quần tây, kaki hoặc jean cho phong cách công sở lẫn smart–casual. Phù hợp làm việc, gặp đối tác hay đi cà phê cuối tuần. Giặt máy nhẹ, lộn trái, phơi mát và ủi ở nhiệt độ phù hợp chất liệu.', 'fa5460f9c69442f4a46e3fa764eede3c.jpg', 'CAT0001', 1, 0, 0, 20, 'SP004', 0, 'CAT0001005', 0),
(15, 'SP0040L', 'Áo Sơ Mi', 'Xanh', 'L', 500000, 'Áo sơ mi phom gọn gàng, chất vải mịn mát (poplin/oxford) ít nhăn, rũ vừa phải giúp lên dáng lịch sự mà vẫn thoải mái. Cổ đứng form, đường may tinh gọn và nút bền màu, dễ phối cùng quần tây, kaki hoặc jean cho phong cách công sở lẫn smart–casual. Phù hợp làm việc, gặp đối tác hay đi cà phê cuối tuần. Giặt máy nhẹ, lộn trái, phơi mát và ủi ở nhiệt độ phù hợp chất liệu.', 'fa5460f9c69442f4a46e3fa764eede3c.jpg', 'CAT0001', 1, 0, 0, 19, 'SP004', 0, 'CAT0001005', 0),
(16, 'SP0040XL', 'Áo Sơ Mi', 'Xanh', 'XL', 500000, 'Áo sơ mi phom gọn gàng, chất vải mịn mát (poplin/oxford) ít nhăn, rũ vừa phải giúp lên dáng lịch sự mà vẫn thoải mái. Cổ đứng form, đường may tinh gọn và nút bền màu, dễ phối cùng quần tây, kaki hoặc jean cho phong cách công sở lẫn smart–casual. Phù hợp làm việc, gặp đối tác hay đi cà phê cuối tuần. Giặt máy nhẹ, lộn trái, phơi mát và ủi ở nhiệt độ phù hợp chất liệu.', 'fa5460f9c69442f4a46e3fa764eede3c.jpg', 'CAT0001', 1, 0, 0, 20, 'SP004', 0, 'CAT0001005', 0),
(17, 'SP005028', 'Quần Tây', 'Đen', '28', 550000, 'Quần tây phom gọn gàng, lưng vừa, ống đứng dễ mặc cho môi trường công sở và sự kiện. Chất vải pha co giãn nhẹ (poly–viscose–spandex) ít nhăn, đổ nếp đẹp, giữ form tốt cả ngày. Lưng trong ráp băng chống trượt áo sơ mi, phần cạp và ly được may tinh gọn, túi trước sau lót mát, không cộm. Dễ phối với sơ mi, blazer hoặc polo lịch sự. Bảo quản: giặt máy chế độ nhẹ hoặc giặt tay, lộn trái, không tẩy mạnh; phơi mát trên móc kẹp ly, ủi nhiệt vừa theo chất liệu.', '575ce9b800e341158a2f97f29e69035f.jpg', 'CAT0002', 1, 0, 0, 20, 'SP005', 1, 'CAT0002001', 0),
(18, 'SP005029', 'Quần Tây', 'Đen', '29', 550000, 'Quần tây phom gọn gàng, lưng vừa, ống đứng dễ mặc cho môi trường công sở và sự kiện. Chất vải pha co giãn nhẹ (poly–viscose–spandex) ít nhăn, đổ nếp đẹp, giữ form tốt cả ngày. Lưng trong ráp băng chống trượt áo sơ mi, phần cạp và ly được may tinh gọn, túi trước sau lót mát, không cộm. Dễ phối với sơ mi, blazer hoặc polo lịch sự. Bảo quản: giặt máy chế độ nhẹ hoặc giặt tay, lộn trái, không tẩy mạnh; phơi mát trên móc kẹp ly, ủi nhiệt vừa theo chất liệu.', '575ce9b800e341158a2f97f29e69035f.jpg', 'CAT0002', 1, 0, 0, 20, 'SP005', 0, 'CAT0002001', 0),
(19, 'SP005030', 'Quần Tây', 'Đen', '30', 550000, 'Quần tây phom gọn gàng, lưng vừa, ống đứng dễ mặc cho môi trường công sở và sự kiện. Chất vải pha co giãn nhẹ (poly–viscose–spandex) ít nhăn, đổ nếp đẹp, giữ form tốt cả ngày. Lưng trong ráp băng chống trượt áo sơ mi, phần cạp và ly được may tinh gọn, túi trước sau lót mát, không cộm. Dễ phối với sơ mi, blazer hoặc polo lịch sự. Bảo quản: giặt máy chế độ nhẹ hoặc giặt tay, lộn trái, không tẩy mạnh; phơi mát trên móc kẹp ly, ủi nhiệt vừa theo chất liệu.', '575ce9b800e341158a2f97f29e69035f.jpg', 'CAT0002', 1, 0, 0, 20, 'SP005', 0, 'CAT0002001', 0),
(20, 'SP005031', 'Quần Tây', 'Đen', '31', 550000, 'Quần tây phom gọn gàng, lưng vừa, ống đứng dễ mặc cho môi trường công sở và sự kiện. Chất vải pha co giãn nhẹ (poly–viscose–spandex) ít nhăn, đổ nếp đẹp, giữ form tốt cả ngày. Lưng trong ráp băng chống trượt áo sơ mi, phần cạp và ly được may tinh gọn, túi trước sau lót mát, không cộm. Dễ phối với sơ mi, blazer hoặc polo lịch sự. Bảo quản: giặt máy chế độ nhẹ hoặc giặt tay, lộn trái, không tẩy mạnh; phơi mát trên móc kẹp ly, ủi nhiệt vừa theo chất liệu.', '575ce9b800e341158a2f97f29e69035f.jpg', 'CAT0002', 1, 0, 0, 20, 'SP005', 0, 'CAT0002001', 0),
(21, 'SP005032', 'Quần Tây', 'Đen', '32', 550000, 'Quần tây phom gọn gàng, lưng vừa, ống đứng dễ mặc cho môi trường công sở và sự kiện. Chất vải pha co giãn nhẹ (poly–viscose–spandex) ít nhăn, đổ nếp đẹp, giữ form tốt cả ngày. Lưng trong ráp băng chống trượt áo sơ mi, phần cạp và ly được may tinh gọn, túi trước sau lót mát, không cộm. Dễ phối với sơ mi, blazer hoặc polo lịch sự. Bảo quản: giặt máy chế độ nhẹ hoặc giặt tay, lộn trái, không tẩy mạnh; phơi mát trên móc kẹp ly, ủi nhiệt vừa theo chất liệu.', '575ce9b800e341158a2f97f29e69035f.jpg', 'CAT0002', 1, 0, 0, 20, 'SP005', 0, 'CAT0002001', 0),
(22, 'SP005033', 'Quần Tây', 'Đen', '33', 550000, 'Quần tây phom gọn gàng, lưng vừa, ống đứng dễ mặc cho môi trường công sở và sự kiện. Chất vải pha co giãn nhẹ (poly–viscose–spandex) ít nhăn, đổ nếp đẹp, giữ form tốt cả ngày. Lưng trong ráp băng chống trượt áo sơ mi, phần cạp và ly được may tinh gọn, túi trước sau lót mát, không cộm. Dễ phối với sơ mi, blazer hoặc polo lịch sự. Bảo quản: giặt máy chế độ nhẹ hoặc giặt tay, lộn trái, không tẩy mạnh; phơi mát trên móc kẹp ly, ủi nhiệt vừa theo chất liệu.', '575ce9b800e341158a2f97f29e69035f.jpg', 'CAT0002', 1, 0, 0, 20, 'SP005', 0, 'CAT0002001', 0),
(23, 'SP005034', 'Quần Tây', 'Đen', '34', 550000, 'Quần tây phom gọn gàng, lưng vừa, ống đứng dễ mặc cho môi trường công sở và sự kiện. Chất vải pha co giãn nhẹ (poly–viscose–spandex) ít nhăn, đổ nếp đẹp, giữ form tốt cả ngày. Lưng trong ráp băng chống trượt áo sơ mi, phần cạp và ly được may tinh gọn, túi trước sau lót mát, không cộm. Dễ phối với sơ mi, blazer hoặc polo lịch sự. Bảo quản: giặt máy chế độ nhẹ hoặc giặt tay, lộn trái, không tẩy mạnh; phơi mát trên móc kẹp ly, ủi nhiệt vừa theo chất liệu.', '575ce9b800e341158a2f97f29e69035f.jpg', 'CAT0002', 1, 0, 0, 20, 'SP005', 0, 'CAT0002001', 0),
(24, 'SP0060F', 'Ví', 'Nâu', 'Freesize', 100000, 'Ví gập gọn vừa túi, bố cục ngăn thẻ – ngăn tiền rõ ràng, da xử lý mềm tay, mép sơn/bo cạnh sạch sẽ. Lót trong bền, kéo rút thẻ mượt; phù hợp đi làm, đi chơi, giữ đồ tối giản nhưng gọn gàng. (Một số mẫu có ngăn xu/khe ID tiện dụng.) Bảo quản: tránh cọ xát vật sắc; lau bằng khăn mềm ẩm nhẹ, phơi râm; không ngâm nước/giặt máy; cất nơi khô thoáng, tránh nén quá nhiều thẻ làm giãn phom.', '4d5111b2549345de95ce22fcb446cccf.jpg', 'CAT0003', 0, 0, 0, 15, 'SP006', 1, 'CAT0003001', 0),
(25, 'SP007028', 'Quần Kaki', 'Nâu Nhạt', '28', 320000, 'Quần kaki dệt twill mềm, ít nhăn, co giãn nhẹ cho chuyển động linh hoạt. Form slim/regular gọn gàng, màu sắc trung tính dễ phối, túi chéo trước và túi paspo sau giữ phom sạch sẽ. Phù hợp đi làm lẫn đi chơi, phối tốt với polo, sơ mi hoặc áo thun. Bảo quản: giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh; phơi mát, ủi nhiệt vừa theo hướng sợi để giữ nếp.', '1b80193cbd0f4cf6a8fee99d7eb312e2.jpg', 'CAT0002', 0, 1, 0, 20, 'SP007', 1, 'CAT0002002', 0),
(26, 'SP007029', 'Quần Kaki', 'Nâu Nhạt', '29', 320000, 'Quần kaki dệt twill mềm, ít nhăn, co giãn nhẹ cho chuyển động linh hoạt. Form slim/regular gọn gàng, màu sắc trung tính dễ phối, túi chéo trước và túi paspo sau giữ phom sạch sẽ. Phù hợp đi làm lẫn đi chơi, phối tốt với polo, sơ mi hoặc áo thun. Bảo quản: giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh; phơi mát, ủi nhiệt vừa theo hướng sợi để giữ nếp.', '1b80193cbd0f4cf6a8fee99d7eb312e2.jpg', 'CAT0002', 0, 1, 0, 20, 'SP007', 0, 'CAT0002002', 0),
(27, 'SP007030', 'Quần Kaki', 'Nâu Nhạt', '30', 320000, 'Quần kaki dệt twill mềm, ít nhăn, co giãn nhẹ cho chuyển động linh hoạt. Form slim/regular gọn gàng, màu sắc trung tính dễ phối, túi chéo trước và túi paspo sau giữ phom sạch sẽ. Phù hợp đi làm lẫn đi chơi, phối tốt với polo, sơ mi hoặc áo thun. Bảo quản: giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh; phơi mát, ủi nhiệt vừa theo hướng sợi để giữ nếp.', '1b80193cbd0f4cf6a8fee99d7eb312e2.jpg', 'CAT0002', 0, 1, 0, 20, 'SP007', 0, 'CAT0002002', 0),
(28, 'SP007031', 'Quần Kaki', 'Nâu Nhạt', '31', 320000, 'Quần kaki dệt twill mềm, ít nhăn, co giãn nhẹ cho chuyển động linh hoạt. Form slim/regular gọn gàng, màu sắc trung tính dễ phối, túi chéo trước và túi paspo sau giữ phom sạch sẽ. Phù hợp đi làm lẫn đi chơi, phối tốt với polo, sơ mi hoặc áo thun. Bảo quản: giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh; phơi mát, ủi nhiệt vừa theo hướng sợi để giữ nếp.', '1b80193cbd0f4cf6a8fee99d7eb312e2.jpg', 'CAT0002', 0, 1, 0, 20, 'SP007', 0, 'CAT0002002', 0),
(29, 'SP007032', 'Quần Kaki', 'Nâu Nhạt', '32', 320000, 'Quần kaki dệt twill mềm, ít nhăn, co giãn nhẹ cho chuyển động linh hoạt. Form slim/regular gọn gàng, màu sắc trung tính dễ phối, túi chéo trước và túi paspo sau giữ phom sạch sẽ. Phù hợp đi làm lẫn đi chơi, phối tốt với polo, sơ mi hoặc áo thun. Bảo quản: giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh; phơi mát, ủi nhiệt vừa theo hướng sợi để giữ nếp.', '1b80193cbd0f4cf6a8fee99d7eb312e2.jpg', 'CAT0002', 0, 1, 0, 20, 'SP007', 0, 'CAT0002002', 0),
(30, 'SP007033', 'Quần Kaki', 'Nâu Nhạt', '33', 320000, 'Quần kaki dệt twill mềm, ít nhăn, co giãn nhẹ cho chuyển động linh hoạt. Form slim/regular gọn gàng, màu sắc trung tính dễ phối, túi chéo trước và túi paspo sau giữ phom sạch sẽ. Phù hợp đi làm lẫn đi chơi, phối tốt với polo, sơ mi hoặc áo thun. Bảo quản: giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh; phơi mát, ủi nhiệt vừa theo hướng sợi để giữ nếp.', '1b80193cbd0f4cf6a8fee99d7eb312e2.jpg', 'CAT0002', 0, 1, 0, 20, 'SP007', 0, 'CAT0002002', 0),
(31, 'SP007034', 'Quần Kaki', 'Nâu Nhạt', '34', 320000, 'Quần kaki dệt twill mềm, ít nhăn, co giãn nhẹ cho chuyển động linh hoạt. Form slim/regular gọn gàng, màu sắc trung tính dễ phối, túi chéo trước và túi paspo sau giữ phom sạch sẽ. Phù hợp đi làm lẫn đi chơi, phối tốt với polo, sơ mi hoặc áo thun. Bảo quản: giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh; phơi mát, ủi nhiệt vừa theo hướng sợi để giữ nếp.', '1b80193cbd0f4cf6a8fee99d7eb312e2.jpg', 'CAT0002', 0, 1, 0, 20, 'SP007', 0, 'CAT0002002', 0),
(32, 'SP0080F', 'Nón', 'Trắng', 'Freesize', 80000, 'Nón chất liệu cotton twill/canvas hoặc polyester thoáng, đỉnh form chuẩn, vành giữ dáng tốt giúp che nắng nhẹ. Bên trong có băng thấm mồ hôi êm, quai gài/khóa tăng-đơ điều chỉnh linh hoạt, đính đường may chắc chắn. Phù hợp đi phố, chơi thể thao hay du lịch; phối dễ với áo thun, polo, sơ mi casual. Bảo quản: giặt tay nhẹ với xà phòng trung tính, không vắt xoắn; dùng khuôn/giấy nhét giữ phom, phơi râm thoáng, tránh sấy nhiệt cao.', '8ee2334fa0f2475698a96fc303dfb52a.jpg', 'CAT0003', 1, 0, 0, 9, 'SP008', 1, 'CAT0003004', 0),
(33, 'SP0090S', 'Áo Polo', 'Trắng', 'S', 320000, 'Áo polo cổ dệt thanh lịch với bề mặt piqué thoáng khí, giữ dáng cổ đứng đẹp suốt ngày dài. Vải co giãn vừa đủ, ít nhăn, thân áo ôm gọn tôn vai ngực nhưng vẫn thoải mái vận động. Phù hợp nhiều hoàn cảnh: đi làm, gặp gỡ khách hàng hay dạo phố, dễ phối với quần tây/kaki/shorts. Bảo quản bằng cách giặt máy nhẹ, lộn trái, tránh sấy nhiệt cao để cổ và bo tay bền hơn.', 'ab6ec60bc05047c9ba31fcde4dcbe801.jpg', 'CAT0001', 1, 0, 0, 19, 'SP009', 1, 'CAT0001001', 0),
(34, 'SP0090M', 'Áo Polo', 'Trắng', 'M', 320000, 'Áo polo cổ dệt thanh lịch với bề mặt piqué thoáng khí, giữ dáng cổ đứng đẹp suốt ngày dài. Vải co giãn vừa đủ, ít nhăn, thân áo ôm gọn tôn vai ngực nhưng vẫn thoải mái vận động. Phù hợp nhiều hoàn cảnh: đi làm, gặp gỡ khách hàng hay dạo phố, dễ phối với quần tây/kaki/shorts. Bảo quản bằng cách giặt máy nhẹ, lộn trái, tránh sấy nhiệt cao để cổ và bo tay bền hơn.', 'ab6ec60bc05047c9ba31fcde4dcbe801.jpg', 'CAT0001', 1, 0, 0, 20, 'SP009', 0, 'CAT0001001', 0),
(35, 'SP0090L', 'Áo Polo', 'Trắng', 'L', 320000, 'Áo polo cổ dệt thanh lịch với bề mặt piqué thoáng khí, giữ dáng cổ đứng đẹp suốt ngày dài. Vải co giãn vừa đủ, ít nhăn, thân áo ôm gọn tôn vai ngực nhưng vẫn thoải mái vận động. Phù hợp nhiều hoàn cảnh: đi làm, gặp gỡ khách hàng hay dạo phố, dễ phối với quần tây/kaki/shorts. Bảo quản bằng cách giặt máy nhẹ, lộn trái, tránh sấy nhiệt cao để cổ và bo tay bền hơn.', 'ab6ec60bc05047c9ba31fcde4dcbe801.jpg', 'CAT0001', 1, 0, 0, 20, 'SP009', 0, 'CAT0001001', 0),
(36, 'SP0090XL', 'Áo Polo', 'Trắng', 'XL', 320000, 'Áo polo cổ dệt thanh lịch với bề mặt piqué thoáng khí, giữ dáng cổ đứng đẹp suốt ngày dài. Vải co giãn vừa đủ, ít nhăn, thân áo ôm gọn tôn vai ngực nhưng vẫn thoải mái vận động. Phù hợp nhiều hoàn cảnh: đi làm, gặp gỡ khách hàng hay dạo phố, dễ phối với quần tây/kaki/shorts. Bảo quản bằng cách giặt máy nhẹ, lộn trái, tránh sấy nhiệt cao để cổ và bo tay bền hơn.', 'ab6ec60bc05047c9ba31fcde4dcbe801.jpg', 'CAT0001', 1, 0, 0, 20, 'SP009', 0, 'CAT0001001', 0),
(37, 'SP0100F', 'Thắt Lưng', 'Đen', 'Freesize', 65000, 'Thắt lưng bản 3.0–3.5 cm, mặt khóa hợp kim chắc tay, phù hợp cả quần âu lẫn jeans/chinos. Chất liệu da (hoặc da tổng hợp) xử lý mềm, bề mặt ít trầy, đường chỉ tinh gọn. Khoảng lỗ đóng chuẩn, dễ chỉnh size; đuôi dây vát gọn, tổng thể thanh lịch. Bảo quản: tránh nước mưa/nguồn nhiệt; lau khô kịp thời, dùng kem dưỡng da định kỳ; treo/đặt phẳng, không cuộn quá chặt để tránh gãy nếp.', '150c104fde5b4f8e8cd1857dcbb70c46.jpg', 'CAT0003', 0, 1, 0, 9, 'SP010', 1, 'CAT0003003', 0),
(38, 'SP0110S', 'Áo Thun', 'Xám', 'S', 250000, 'Áo thun MENSTA được may từ chất liệu cotton mềm mịn phối sợi co giãn (95% cotton, 5% spandex) cho cảm giác thoáng mát, thấm hút mồ hôi và đàn hồi 4 chiều, giữ form tốt sau nhiều lần giặt. Phom Regular dễ mặc, vai áo can chắc chắn, đường may coverstitch hạn chế bai dão. Cổ tròn ôm vừa, không bó; bo tay gọn gàng; bảng size chuẩn vóc dáng người Việt. Thiết kế tối giản, màu sắc cơ bản dễ phối với quần jeans, chino hoặc short cho cả đi học, đi làm lẫn dạo phố. Hướng dẫn bảo quản: giặt máy chế độ nhẹ, lộn trái, không giặt chung đồ dễ phai, phơi nơi thoáng mát, ủi ở mức nhiệt thấp.', 'ac5408a3d2fb4a1aaad63f6532d61644.jpg', 'CAT0001', 0, 1, 0, 20, 'SP011', 1, 'CAT0001004', 0),
(39, 'SP0110M', 'Áo Thun', 'Xám', 'M', 250000, 'Áo thun MENSTA được may từ chất liệu cotton mềm mịn phối sợi co giãn (95% cotton, 5% spandex) cho cảm giác thoáng mát, thấm hút mồ hôi và đàn hồi 4 chiều, giữ form tốt sau nhiều lần giặt. Phom Regular dễ mặc, vai áo can chắc chắn, đường may coverstitch hạn chế bai dão. Cổ tròn ôm vừa, không bó; bo tay gọn gàng; bảng size chuẩn vóc dáng người Việt. Thiết kế tối giản, màu sắc cơ bản dễ phối với quần jeans, chino hoặc short cho cả đi học, đi làm lẫn dạo phố. Hướng dẫn bảo quản: giặt máy chế độ nhẹ, lộn trái, không giặt chung đồ dễ phai, phơi nơi thoáng mát, ủi ở mức nhiệt thấp.', 'ac5408a3d2fb4a1aaad63f6532d61644.jpg', 'CAT0001', 0, 1, 0, 20, 'SP011', 0, 'CAT0001004', 0),
(40, 'SP0110L', 'Áo Thun', 'Xám', 'L', 250000, 'Áo thun MENSTA được may từ chất liệu cotton mềm mịn phối sợi co giãn (95% cotton, 5% spandex) cho cảm giác thoáng mát, thấm hút mồ hôi và đàn hồi 4 chiều, giữ form tốt sau nhiều lần giặt. Phom Regular dễ mặc, vai áo can chắc chắn, đường may coverstitch hạn chế bai dão. Cổ tròn ôm vừa, không bó; bo tay gọn gàng; bảng size chuẩn vóc dáng người Việt. Thiết kế tối giản, màu sắc cơ bản dễ phối với quần jeans, chino hoặc short cho cả đi học, đi làm lẫn dạo phố. Hướng dẫn bảo quản: giặt máy chế độ nhẹ, lộn trái, không giặt chung đồ dễ phai, phơi nơi thoáng mát, ủi ở mức nhiệt thấp.', 'ac5408a3d2fb4a1aaad63f6532d61644.jpg', 'CAT0001', 0, 1, 0, 20, 'SP011', 0, 'CAT0001004', 0),
(41, 'SP0110XL', 'Áo Thun', 'Xám', 'XL', 250000, 'Áo thun MENSTA được may từ chất liệu cotton mềm mịn phối sợi co giãn (95% cotton, 5% spandex) cho cảm giác thoáng mát, thấm hút mồ hôi và đàn hồi 4 chiều, giữ form tốt sau nhiều lần giặt. Phom Regular dễ mặc, vai áo can chắc chắn, đường may coverstitch hạn chế bai dão. Cổ tròn ôm vừa, không bó; bo tay gọn gàng; bảng size chuẩn vóc dáng người Việt. Thiết kế tối giản, màu sắc cơ bản dễ phối với quần jeans, chino hoặc short cho cả đi học, đi làm lẫn dạo phố. Hướng dẫn bảo quản: giặt máy chế độ nhẹ, lộn trái, không giặt chung đồ dễ phai, phơi nơi thoáng mát, ủi ở mức nhiệt thấp.', 'ac5408a3d2fb4a1aaad63f6532d61644.jpg', 'CAT0001', 0, 1, 0, 19, 'SP011', 0, 'CAT0001004', 0),
(42, 'SP012028', 'Quần Jean', 'Xanh', '28', 450000, 'Quần jean MENSTA làm từ denim dày dặn, có độ co giãn thoải mái, giữ phom tốt và hạn chế bai nhão sau nhiều lần giặt. Form slim/straight gọn gàng, xử lý wash hiện đại giúp màu lên đẹp và bền. Đường may chắc chắn, khóa kéo kim loại mượt, túi trước sau tiện dụng. Dễ phối cùng áo thun, polo hay sơ mi cho đi học, đi làm casual và dạo phố hằng ngày.', '55bf47e96c5943f9a17fa61411968337.jpg', 'CAT0002', 1, 0, 0, 19, 'SP012', 1, 'CAT0002003', 0),
(43, 'SP012029', 'Quần Jean', 'Xanh', '29', 450000, 'Quần jean MENSTA làm từ denim dày dặn, có độ co giãn thoải mái, giữ phom tốt và hạn chế bai nhão sau nhiều lần giặt. Form slim/straight gọn gàng, xử lý wash hiện đại giúp màu lên đẹp và bền. Đường may chắc chắn, khóa kéo kim loại mượt, túi trước sau tiện dụng. Dễ phối cùng áo thun, polo hay sơ mi cho đi học, đi làm casual và dạo phố hằng ngày.', '55bf47e96c5943f9a17fa61411968337.jpg', 'CAT0002', 1, 0, 0, 20, 'SP012', 0, 'CAT0002003', 0),
(44, 'SP012030', 'Quần Jean', 'Xanh', '30', 450000, 'Quần jean MENSTA làm từ denim dày dặn, có độ co giãn thoải mái, giữ phom tốt và hạn chế bai nhão sau nhiều lần giặt. Form slim/straight gọn gàng, xử lý wash hiện đại giúp màu lên đẹp và bền. Đường may chắc chắn, khóa kéo kim loại mượt, túi trước sau tiện dụng. Dễ phối cùng áo thun, polo hay sơ mi cho đi học, đi làm casual và dạo phố hằng ngày.', '55bf47e96c5943f9a17fa61411968337.jpg', 'CAT0002', 1, 0, 0, 20, 'SP012', 0, 'CAT0002003', 0),
(45, 'SP012031', 'Quần Jean', 'Xanh', '31', 450000, 'Quần jean MENSTA làm từ denim dày dặn, có độ co giãn thoải mái, giữ phom tốt và hạn chế bai nhão sau nhiều lần giặt. Form slim/straight gọn gàng, xử lý wash hiện đại giúp màu lên đẹp và bền. Đường may chắc chắn, khóa kéo kim loại mượt, túi trước sau tiện dụng. Dễ phối cùng áo thun, polo hay sơ mi cho đi học, đi làm casual và dạo phố hằng ngày.', '55bf47e96c5943f9a17fa61411968337.jpg', 'CAT0002', 1, 0, 0, 19, 'SP012', 0, 'CAT0002003', 0),
(46, 'SP012032', 'Quần Jean', 'Xanh', '32', 450000, 'Quần jean MENSTA làm từ denim dày dặn, có độ co giãn thoải mái, giữ phom tốt và hạn chế bai nhão sau nhiều lần giặt. Form slim/straight gọn gàng, xử lý wash hiện đại giúp màu lên đẹp và bền. Đường may chắc chắn, khóa kéo kim loại mượt, túi trước sau tiện dụng. Dễ phối cùng áo thun, polo hay sơ mi cho đi học, đi làm casual và dạo phố hằng ngày.', '55bf47e96c5943f9a17fa61411968337.jpg', 'CAT0002', 1, 0, 0, 20, 'SP012', 0, 'CAT0002003', 0),
(47, 'SP012033', 'Quần Jean', 'Xanh', '33', 450000, 'Quần jean MENSTA làm từ denim dày dặn, có độ co giãn thoải mái, giữ phom tốt và hạn chế bai nhão sau nhiều lần giặt. Form slim/straight gọn gàng, xử lý wash hiện đại giúp màu lên đẹp và bền. Đường may chắc chắn, khóa kéo kim loại mượt, túi trước sau tiện dụng. Dễ phối cùng áo thun, polo hay sơ mi cho đi học, đi làm casual và dạo phố hằng ngày.', '55bf47e96c5943f9a17fa61411968337.jpg', 'CAT0002', 1, 0, 0, 20, 'SP012', 0, 'CAT0002003', 0),
(48, 'SP012034', 'Quần Jean', 'Xanh', '34', 450000, 'Quần jean MENSTA làm từ denim dày dặn, có độ co giãn thoải mái, giữ phom tốt và hạn chế bai nhão sau nhiều lần giặt. Form slim/straight gọn gàng, xử lý wash hiện đại giúp màu lên đẹp và bền. Đường may chắc chắn, khóa kéo kim loại mượt, túi trước sau tiện dụng. Dễ phối cùng áo thun, polo hay sơ mi cho đi học, đi làm casual và dạo phố hằng ngày.', '55bf47e96c5943f9a17fa61411968337.jpg', 'CAT0002', 1, 0, 0, 20, 'SP012', 0, 'CAT0002003', 0),
(49, 'SP013028', 'Quần Short', 'Xanh', '28', 280000, 'Quần short MENSTA nhẹ, thoáng và thấm hút tốt, phù hợp khí hậu nóng ẩm. Chiều dài vừa gối, lưng thun có dây rút thoải mái, túi xéo trước và túi sau tiện dụng. Chất liệu mềm, có độ co giãn giúp vận động tự do khi dạo phố, du lịch hay tập luyện nhẹ. Dễ phối với áo thun/polo và giày thể thao để tạo set đồ năng động.', '94bdc8c5fc8d4c5bb2ec4cf002783b65.jpg', 'CAT0002', 0, 1, 0, 20, 'SP013', 1, 'CAT0002004', 0),
(50, 'SP013029', 'Quần Short', 'Xanh', '29', 280000, 'Quần short MENSTA nhẹ, thoáng và thấm hút tốt, phù hợp khí hậu nóng ẩm. Chiều dài vừa gối, lưng thun có dây rút thoải mái, túi xéo trước và túi sau tiện dụng. Chất liệu mềm, có độ co giãn giúp vận động tự do khi dạo phố, du lịch hay tập luyện nhẹ. Dễ phối với áo thun/polo và giày thể thao để tạo set đồ năng động.', '94bdc8c5fc8d4c5bb2ec4cf002783b65.jpg', 'CAT0002', 0, 1, 0, 20, 'SP013', 0, 'CAT0002004', 0),
(51, 'SP013030', 'Quần Short', 'Xanh', '30', 280000, 'Quần short MENSTA nhẹ, thoáng và thấm hút tốt, phù hợp khí hậu nóng ẩm. Chiều dài vừa gối, lưng thun có dây rút thoải mái, túi xéo trước và túi sau tiện dụng. Chất liệu mềm, có độ co giãn giúp vận động tự do khi dạo phố, du lịch hay tập luyện nhẹ. Dễ phối với áo thun/polo và giày thể thao để tạo set đồ năng động.', '94bdc8c5fc8d4c5bb2ec4cf002783b65.jpg', 'CAT0002', 0, 1, 0, 19, 'SP013', 0, 'CAT0002004', 0),
(52, 'SP013031', 'Quần Short', 'Xanh', '31', 280000, 'Quần short MENSTA nhẹ, thoáng và thấm hút tốt, phù hợp khí hậu nóng ẩm. Chiều dài vừa gối, lưng thun có dây rút thoải mái, túi xéo trước và túi sau tiện dụng. Chất liệu mềm, có độ co giãn giúp vận động tự do khi dạo phố, du lịch hay tập luyện nhẹ. Dễ phối với áo thun/polo và giày thể thao để tạo set đồ năng động.', '94bdc8c5fc8d4c5bb2ec4cf002783b65.jpg', 'CAT0002', 0, 1, 0, 19, 'SP013', 0, 'CAT0002004', 0),
(53, 'SP013032', 'Quần Short', 'Xanh', '32', 280000, 'Quần short MENSTA nhẹ, thoáng và thấm hút tốt, phù hợp khí hậu nóng ẩm. Chiều dài vừa gối, lưng thun có dây rút thoải mái, túi xéo trước và túi sau tiện dụng. Chất liệu mềm, có độ co giãn giúp vận động tự do khi dạo phố, du lịch hay tập luyện nhẹ. Dễ phối với áo thun/polo và giày thể thao để tạo set đồ năng động.', '94bdc8c5fc8d4c5bb2ec4cf002783b65.jpg', 'CAT0002', 0, 1, 0, 20, 'SP013', 0, 'CAT0002004', 0),
(54, 'SP013033', 'Quần Short', 'Xanh', '33', 280000, 'Quần short MENSTA nhẹ, thoáng và thấm hút tốt, phù hợp khí hậu nóng ẩm. Chiều dài vừa gối, lưng thun có dây rút thoải mái, túi xéo trước và túi sau tiện dụng. Chất liệu mềm, có độ co giãn giúp vận động tự do khi dạo phố, du lịch hay tập luyện nhẹ. Dễ phối với áo thun/polo và giày thể thao để tạo set đồ năng động.', '94bdc8c5fc8d4c5bb2ec4cf002783b65.jpg', 'CAT0002', 0, 1, 0, 20, 'SP013', 0, 'CAT0002004', 0),
(55, 'SP013034', 'Quần Short', 'Xanh', '34', 280000, 'Quần short MENSTA nhẹ, thoáng và thấm hút tốt, phù hợp khí hậu nóng ẩm. Chiều dài vừa gối, lưng thun có dây rút thoải mái, túi xéo trước và túi sau tiện dụng. Chất liệu mềm, có độ co giãn giúp vận động tự do khi dạo phố, du lịch hay tập luyện nhẹ. Dễ phối với áo thun/polo và giày thể thao để tạo set đồ năng động.', '94bdc8c5fc8d4c5bb2ec4cf002783b65.jpg', 'CAT0002', 0, 1, 0, 20, 'SP013', 0, 'CAT0002004', 0),
(56, 'SP0140F', 'Nơ', 'Đen', 'Freesize', 65000, 'Nơ & cà vạt Mensta hoàn thiện diện mạo lịch lãm cho đi làm, thuyết trình, dự tiệc và cưới hỏi. Chất liệu lụa/satin/knit êm mượt, giữ nếp tốt, bền màu; bản tiêu chuẩn 6–7 cm dễ phối nhiều dáng người. Tùy chọn nơ thắt sẵn hoặc tự thắt, cà vạt trơn/kẻ/chấm bi với gam đen, navy, đỏ đô… phù hợp mọi phong cách. Khi thắt Windsor/half-Windsor, nút lên form gọn gàng, cân đối cổ áo và tạo điểm nhấn tinh tế. Dễ kết hợp sơ mi trắng, xanh nhạt hoặc kẻ nhỏ cùng vest tối màu để tổng thể hài hòa mà vẫn nổi bật. Lựa chọn phụ kiện nhỏ nhưng nâng tầm thần thái, giúp outfit của bạn chỉn chu suốt cả ngày.', '3ec2130438b14fe091eae116e3e28a3e.jpg', 'CAT0003', 0, 0, 0, 14, 'SP014', 1, 'CAT0003002', 0),
(57, 'SP015028', 'Quần Jean', 'Xám Nhạt', '28', 480000, 'Quần jean MENSTA làm từ denim dày dặn, có độ co giãn thoải mái, giữ phom tốt và hạn chế bai nhão sau nhiều lần giặt. Form slim/straight gọn gàng, xử lý wash hiện đại giúp màu lên đẹp và bền. Đường may chắc chắn, khóa kéo kim loại mượt, túi trước sau tiện dụng. Dễ phối cùng áo thun, polo hay sơ mi cho đi học, đi làm casual và dạo phố hằng ngày.', '17d284f66e774ca88500bed9800f9ae7.jpg', 'CAT0002', 0, 0, 0, 20, 'SP015', 1, 'CAT0002003', 0),
(58, 'SP015029', 'Quần Jean', 'Xám Nhạt', '29', 480000, 'Quần jean MENSTA làm từ denim dày dặn, có độ co giãn thoải mái, giữ phom tốt và hạn chế bai nhão sau nhiều lần giặt. Form slim/straight gọn gàng, xử lý wash hiện đại giúp màu lên đẹp và bền. Đường may chắc chắn, khóa kéo kim loại mượt, túi trước sau tiện dụng. Dễ phối cùng áo thun, polo hay sơ mi cho đi học, đi làm casual và dạo phố hằng ngày.', '17d284f66e774ca88500bed9800f9ae7.jpg', 'CAT0002', 0, 0, 0, 20, 'SP015', 0, 'CAT0002003', 0),
(59, 'SP015030', 'Quần Jean', 'Xám Nhạt', '30', 480000, 'Quần jean MENSTA làm từ denim dày dặn, có độ co giãn thoải mái, giữ phom tốt và hạn chế bai nhão sau nhiều lần giặt. Form slim/straight gọn gàng, xử lý wash hiện đại giúp màu lên đẹp và bền. Đường may chắc chắn, khóa kéo kim loại mượt, túi trước sau tiện dụng. Dễ phối cùng áo thun, polo hay sơ mi cho đi học, đi làm casual và dạo phố hằng ngày.', '17d284f66e774ca88500bed9800f9ae7.jpg', 'CAT0002', 0, 0, 0, 20, 'SP015', 0, 'CAT0002003', 0),
(60, 'SP015031', 'Quần Jean', 'Xám Nhạt', '31', 480000, 'Quần jean MENSTA làm từ denim dày dặn, có độ co giãn thoải mái, giữ phom tốt và hạn chế bai nhão sau nhiều lần giặt. Form slim/straight gọn gàng, xử lý wash hiện đại giúp màu lên đẹp và bền. Đường may chắc chắn, khóa kéo kim loại mượt, túi trước sau tiện dụng. Dễ phối cùng áo thun, polo hay sơ mi cho đi học, đi làm casual và dạo phố hằng ngày.', '17d284f66e774ca88500bed9800f9ae7.jpg', 'CAT0002', 0, 0, 0, 20, 'SP015', 0, 'CAT0002003', 0),
(61, 'SP015032', 'Quần Jean', 'Xám Nhạt', '32', 480000, 'Quần jean MENSTA làm từ denim dày dặn, có độ co giãn thoải mái, giữ phom tốt và hạn chế bai nhão sau nhiều lần giặt. Form slim/straight gọn gàng, xử lý wash hiện đại giúp màu lên đẹp và bền. Đường may chắc chắn, khóa kéo kim loại mượt, túi trước sau tiện dụng. Dễ phối cùng áo thun, polo hay sơ mi cho đi học, đi làm casual và dạo phố hằng ngày.', '17d284f66e774ca88500bed9800f9ae7.jpg', 'CAT0002', 0, 0, 0, 20, 'SP015', 0, 'CAT0002003', 0),
(62, 'SP015033', 'Quần Jean', 'Xám Nhạt', '33', 480000, 'Quần jean MENSTA làm từ denim dày dặn, có độ co giãn thoải mái, giữ phom tốt và hạn chế bai nhão sau nhiều lần giặt. Form slim/straight gọn gàng, xử lý wash hiện đại giúp màu lên đẹp và bền. Đường may chắc chắn, khóa kéo kim loại mượt, túi trước sau tiện dụng. Dễ phối cùng áo thun, polo hay sơ mi cho đi học, đi làm casual và dạo phố hằng ngày.', '17d284f66e774ca88500bed9800f9ae7.jpg', 'CAT0002', 0, 0, 0, 20, 'SP015', 0, 'CAT0002003', 0),
(63, 'SP015034', 'Quần Jean', 'Xám Nhạt', '34', 480000, 'Quần jean MENSTA làm từ denim dày dặn, có độ co giãn thoải mái, giữ phom tốt và hạn chế bai nhão sau nhiều lần giặt. Form slim/straight gọn gàng, xử lý wash hiện đại giúp màu lên đẹp và bền. Đường may chắc chắn, khóa kéo kim loại mượt, túi trước sau tiện dụng. Dễ phối cùng áo thun, polo hay sơ mi cho đi học, đi làm casual và dạo phố hằng ngày.', '17d284f66e774ca88500bed9800f9ae7.jpg', 'CAT0002', 0, 0, 0, 20, 'SP015', 0, 'CAT0002003', 0),
(64, 'SP0160S', 'Áo Sơ Mi', 'Trắng', 'S', 500000, 'Áo sơ mi phom gọn gàng, chất vải mịn mát (poplin/oxford) ít nhăn, rũ vừa phải giúp lên dáng lịch sự mà vẫn thoải mái. Cổ đứng form, đường may tinh gọn và nút bền màu, dễ phối cùng quần tây, kaki hoặc jean cho phong cách công sở lẫn smart–casual. Phù hợp làm việc, gặp đối tác hay đi cà phê cuối tuần. Giặt máy nhẹ, lộn trái, phơi mát và ủi ở nhiệt độ phù hợp chất liệu.', '3aa8d1f514184387921f0b218e05d1bc.jpg', 'CAT0001', 0, 0, 0, 19, 'SP016', 1, 'CAT0001005', 0),
(65, 'SP0160M', 'Áo Sơ Mi', 'Trắng', 'M', 500000, 'Áo sơ mi phom gọn gàng, chất vải mịn mát (poplin/oxford) ít nhăn, rũ vừa phải giúp lên dáng lịch sự mà vẫn thoải mái. Cổ đứng form, đường may tinh gọn và nút bền màu, dễ phối cùng quần tây, kaki hoặc jean cho phong cách công sở lẫn smart–casual. Phù hợp làm việc, gặp đối tác hay đi cà phê cuối tuần. Giặt máy nhẹ, lộn trái, phơi mát và ủi ở nhiệt độ phù hợp chất liệu.', '3aa8d1f514184387921f0b218e05d1bc.jpg', 'CAT0001', 0, 0, 0, 20, 'SP016', 0, 'CAT0001005', 0),
(66, 'SP0160L', 'Áo Sơ Mi', 'Trắng', 'L', 500000, 'Áo sơ mi phom gọn gàng, chất vải mịn mát (poplin/oxford) ít nhăn, rũ vừa phải giúp lên dáng lịch sự mà vẫn thoải mái. Cổ đứng form, đường may tinh gọn và nút bền màu, dễ phối cùng quần tây, kaki hoặc jean cho phong cách công sở lẫn smart–casual. Phù hợp làm việc, gặp đối tác hay đi cà phê cuối tuần. Giặt máy nhẹ, lộn trái, phơi mát và ủi ở nhiệt độ phù hợp chất liệu.', '3aa8d1f514184387921f0b218e05d1bc.jpg', 'CAT0001', 0, 0, 0, 20, 'SP016', 0, 'CAT0001005', 0),
(67, 'SP0160XL', 'Áo Sơ Mi', 'Trắng', 'XL', 500000, 'Áo sơ mi phom gọn gàng, chất vải mịn mát (poplin/oxford) ít nhăn, rũ vừa phải giúp lên dáng lịch sự mà vẫn thoải mái. Cổ đứng form, đường may tinh gọn và nút bền màu, dễ phối cùng quần tây, kaki hoặc jean cho phong cách công sở lẫn smart–casual. Phù hợp làm việc, gặp đối tác hay đi cà phê cuối tuần. Giặt máy nhẹ, lộn trái, phơi mát và ủi ở nhiệt độ phù hợp chất liệu.', '3aa8d1f514184387921f0b218e05d1bc.jpg', 'CAT0001', 0, 0, 0, 20, 'SP016', 0, 'CAT0001005', 0),
(68, 'SP0170F', 'Ví', 'Đen', 'Freesize', 120000, 'Ví gập gọn vừa túi, bố cục ngăn thẻ – ngăn tiền rõ ràng, da xử lý mềm tay, mép sơn/bo cạnh sạch sẽ. Lót trong bền, kéo rút thẻ mượt; phù hợp đi làm, đi chơi, giữ đồ tối giản nhưng gọn gàng. (Một số mẫu có ngăn xu/khe ID tiện dụng.) Bảo quản: tránh cọ xát vật sắc; lau bằng khăn mềm ẩm nhẹ, phơi râm; không ngâm nước/giặt máy; cất nơi khô thoáng, tránh nén quá nhiều thẻ làm giãn phom.', '54c1b1414d4e4aa4900b61fbe25785cc.jpg', 'CAT0003', 1, 0, 0, 15, 'SP017', 1, 'CAT0003001', 0),
(69, 'SP0180S', 'Áo Khoác', 'Xanh Lá', 'S', 420000, 'Áo khoác nhẹ đa dụng cho thời tiết mát hoặc phòng điều hòa, chất vải dày vừa chống gió nhẹ và giữ ấm tốt, bề mặt êm ít bám bụi. Khóa kéo/bấm mượt, túi tiện dụng và đường cắt may gọn giúp tổng thể đứng dáng, dễ layer với áo thun hoặc polo. Phù hợp đi làm, đi chơi, du lịch. Khuyến nghị giặt tay hoặc giặt máy với túi giặt ở chế độ nhẹ, không tẩy, phơi mát và tránh sấy nhiệt cao.', 'cf29824a42e54d268322de806fed80b3.jpg', 'CAT0001', 1, 0, 0, 20, 'SP018', 1, 'CAT0001003', 0),
(70, 'SP0180M', 'Áo Khoác', 'Xanh Lá', 'M', 420000, 'Áo khoác nhẹ đa dụng cho thời tiết mát hoặc phòng điều hòa, chất vải dày vừa chống gió nhẹ và giữ ấm tốt, bề mặt êm ít bám bụi. Khóa kéo/bấm mượt, túi tiện dụng và đường cắt may gọn giúp tổng thể đứng dáng, dễ layer với áo thun hoặc polo. Phù hợp đi làm, đi chơi, du lịch. Khuyến nghị giặt tay hoặc giặt máy với túi giặt ở chế độ nhẹ, không tẩy, phơi mát và tránh sấy nhiệt cao.', 'cf29824a42e54d268322de806fed80b3.jpg', 'CAT0001', 1, 0, 0, 20, 'SP018', 0, 'CAT0001003', 0),
(71, 'SP0180L', 'Áo Khoác', 'Xanh Lá', 'L', 420000, 'Áo khoác nhẹ đa dụng cho thời tiết mát hoặc phòng điều hòa, chất vải dày vừa chống gió nhẹ và giữ ấm tốt, bề mặt êm ít bám bụi. Khóa kéo/bấm mượt, túi tiện dụng và đường cắt may gọn giúp tổng thể đứng dáng, dễ layer với áo thun hoặc polo. Phù hợp đi làm, đi chơi, du lịch. Khuyến nghị giặt tay hoặc giặt máy với túi giặt ở chế độ nhẹ, không tẩy, phơi mát và tránh sấy nhiệt cao.', 'cf29824a42e54d268322de806fed80b3.jpg', 'CAT0001', 1, 0, 0, 20, 'SP018', 0, 'CAT0001003', 0),
(72, 'SP0180XL', 'Áo Khoác', 'Xanh Lá', 'XL', 420000, 'Áo khoác nhẹ đa dụng cho thời tiết mát hoặc phòng điều hòa, chất vải dày vừa chống gió nhẹ và giữ ấm tốt, bề mặt êm ít bám bụi. Khóa kéo/bấm mượt, túi tiện dụng và đường cắt may gọn giúp tổng thể đứng dáng, dễ layer với áo thun hoặc polo. Phù hợp đi làm, đi chơi, du lịch. Khuyến nghị giặt tay hoặc giặt máy với túi giặt ở chế độ nhẹ, không tẩy, phơi mát và tránh sấy nhiệt cao.', 'cf29824a42e54d268322de806fed80b3.jpg', 'CAT0001', 1, 0, 0, 20, 'SP018', 0, 'CAT0001003', 0),
(73, 'SP0190S', 'Áo Sơ Mi', 'Xanh Navy', 'S', 550000, 'Áo sơ mi phom gọn gàng, chất vải mịn mát (poplin/oxford) ít nhăn, rũ vừa phải giúp lên dáng lịch sự mà vẫn thoải mái. Cổ đứng form, đường may tinh gọn và nút bền màu, dễ phối cùng quần tây, kaki hoặc jean cho phong cách công sở lẫn smart–casual. Phù hợp làm việc, gặp đối tác hay đi cà phê cuối tuần. Giặt máy nhẹ, lộn trái, phơi mát và ủi ở nhiệt độ phù hợp chất liệu.', '29398ce97e0f423c8e3d4611a6483ad6.jpg', 'CAT0001', 0, 1, 0, 20, 'SP019', 1, 'CAT0001005', 0),
(74, 'SP0190M', 'Áo Sơ Mi', 'Xanh Navy', 'M', 550000, 'Áo sơ mi phom gọn gàng, chất vải mịn mát (poplin/oxford) ít nhăn, rũ vừa phải giúp lên dáng lịch sự mà vẫn thoải mái. Cổ đứng form, đường may tinh gọn và nút bền màu, dễ phối cùng quần tây, kaki hoặc jean cho phong cách công sở lẫn smart–casual. Phù hợp làm việc, gặp đối tác hay đi cà phê cuối tuần. Giặt máy nhẹ, lộn trái, phơi mát và ủi ở nhiệt độ phù hợp chất liệu.', '29398ce97e0f423c8e3d4611a6483ad6.jpg', 'CAT0001', 0, 1, 0, 20, 'SP019', 0, 'CAT0001005', 0),
(75, 'SP0190L', 'Áo Sơ Mi', 'Xanh Navy', 'L', 550000, 'Áo sơ mi phom gọn gàng, chất vải mịn mát (poplin/oxford) ít nhăn, rũ vừa phải giúp lên dáng lịch sự mà vẫn thoải mái. Cổ đứng form, đường may tinh gọn và nút bền màu, dễ phối cùng quần tây, kaki hoặc jean cho phong cách công sở lẫn smart–casual. Phù hợp làm việc, gặp đối tác hay đi cà phê cuối tuần. Giặt máy nhẹ, lộn trái, phơi mát và ủi ở nhiệt độ phù hợp chất liệu.', '29398ce97e0f423c8e3d4611a6483ad6.jpg', 'CAT0001', 0, 1, 0, 20, 'SP019', 0, 'CAT0001005', 0),
(76, 'SP0190XL', 'Áo Sơ Mi', 'Xanh Navy', 'XL', 550000, 'Áo sơ mi phom gọn gàng, chất vải mịn mát (poplin/oxford) ít nhăn, rũ vừa phải giúp lên dáng lịch sự mà vẫn thoải mái. Cổ đứng form, đường may tinh gọn và nút bền màu, dễ phối cùng quần tây, kaki hoặc jean cho phong cách công sở lẫn smart–casual. Phù hợp làm việc, gặp đối tác hay đi cà phê cuối tuần. Giặt máy nhẹ, lộn trái, phơi mát và ủi ở nhiệt độ phù hợp chất liệu.', '29398ce97e0f423c8e3d4611a6483ad6.jpg', 'CAT0001', 0, 1, 0, 20, 'SP019', 0, 'CAT0001005', 0),
(77, 'SP0200S', 'Áo Polo', 'Xanh Rêu', 'S', 300000, 'Áo polo cổ dệt thanh lịch với bề mặt piqué thoáng khí, giữ dáng cổ đứng đẹp suốt ngày dài. Vải co giãn vừa đủ, ít nhăn, thân áo ôm gọn tôn vai ngực nhưng vẫn thoải mái vận động. Phù hợp nhiều hoàn cảnh: đi làm, gặp gỡ khách hàng hay dạo phố, dễ phối với quần tây/kaki/shorts. Bảo quản bằng cách giặt máy nhẹ, lộn trái, tránh sấy nhiệt cao để cổ và bo tay bền hơn.', 'fdd0513b80484da0be0e323009ea556f.jpg', 'CAT0001', 0, 1, 0, 20, 'SP020', 1, 'CAT0001001', 0),
(78, 'SP0200M', 'Áo Polo', 'Xanh Rêu', 'M', 300000, 'Áo polo cổ dệt thanh lịch với bề mặt piqué thoáng khí, giữ dáng cổ đứng đẹp suốt ngày dài. Vải co giãn vừa đủ, ít nhăn, thân áo ôm gọn tôn vai ngực nhưng vẫn thoải mái vận động. Phù hợp nhiều hoàn cảnh: đi làm, gặp gỡ khách hàng hay dạo phố, dễ phối với quần tây/kaki/shorts. Bảo quản bằng cách giặt máy nhẹ, lộn trái, tránh sấy nhiệt cao để cổ và bo tay bền hơn.', 'fdd0513b80484da0be0e323009ea556f.jpg', 'CAT0001', 0, 1, 0, 20, 'SP020', 0, 'CAT0001001', 0),
(79, 'SP0200L', 'Áo Polo', 'Xanh Rêu', 'L', 300000, 'Áo polo cổ dệt thanh lịch với bề mặt piqué thoáng khí, giữ dáng cổ đứng đẹp suốt ngày dài. Vải co giãn vừa đủ, ít nhăn, thân áo ôm gọn tôn vai ngực nhưng vẫn thoải mái vận động. Phù hợp nhiều hoàn cảnh: đi làm, gặp gỡ khách hàng hay dạo phố, dễ phối với quần tây/kaki/shorts. Bảo quản bằng cách giặt máy nhẹ, lộn trái, tránh sấy nhiệt cao để cổ và bo tay bền hơn.', 'fdd0513b80484da0be0e323009ea556f.jpg', 'CAT0001', 0, 1, 0, 20, 'SP020', 0, 'CAT0001001', 0),
(80, 'SP0200XL', 'Áo Polo', 'Xanh Rêu', 'XL', 300000, 'Áo polo cổ dệt thanh lịch với bề mặt piqué thoáng khí, giữ dáng cổ đứng đẹp suốt ngày dài. Vải co giãn vừa đủ, ít nhăn, thân áo ôm gọn tôn vai ngực nhưng vẫn thoải mái vận động. Phù hợp nhiều hoàn cảnh: đi làm, gặp gỡ khách hàng hay dạo phố, dễ phối với quần tây/kaki/shorts. Bảo quản bằng cách giặt máy nhẹ, lộn trái, tránh sấy nhiệt cao để cổ và bo tay bền hơn.', 'fdd0513b80484da0be0e323009ea556f.jpg', 'CAT0001', 0, 1, 0, 20, 'SP020', 0, 'CAT0001001', 0),
(81, 'SP021028', 'Quần Short', 'Đen', '28', 280000, 'Quần short MENSTA nhẹ, thoáng và thấm hút tốt, phù hợp khí hậu nóng ẩm. Chiều dài vừa gối, lưng thun có dây rút thoải mái, túi xéo trước và túi sau tiện dụng. Chất liệu mềm, có độ co giãn giúp vận động tự do khi dạo phố, du lịch hay tập luyện nhẹ. Dễ phối với áo thun/polo và giày thể thao để tạo set đồ năng động.', '4af3839480804187ac0298484ae56c29.jpg', 'CAT0002', 0, 0, 0, 20, 'SP021', 1, 'CAT0002004', 0),
(82, 'SP021029', 'Quần Short', 'Đen', '29', 280000, 'Quần short MENSTA nhẹ, thoáng và thấm hút tốt, phù hợp khí hậu nóng ẩm. Chiều dài vừa gối, lưng thun có dây rút thoải mái, túi xéo trước và túi sau tiện dụng. Chất liệu mềm, có độ co giãn giúp vận động tự do khi dạo phố, du lịch hay tập luyện nhẹ. Dễ phối với áo thun/polo và giày thể thao để tạo set đồ năng động.', '4af3839480804187ac0298484ae56c29.jpg', 'CAT0002', 0, 0, 0, 20, 'SP021', 0, 'CAT0002004', 0),
(83, 'SP021030', 'Quần Short', 'Đen', '30', 280000, 'Quần short MENSTA nhẹ, thoáng và thấm hút tốt, phù hợp khí hậu nóng ẩm. Chiều dài vừa gối, lưng thun có dây rút thoải mái, túi xéo trước và túi sau tiện dụng. Chất liệu mềm, có độ co giãn giúp vận động tự do khi dạo phố, du lịch hay tập luyện nhẹ. Dễ phối với áo thun/polo và giày thể thao để tạo set đồ năng động.', '4af3839480804187ac0298484ae56c29.jpg', 'CAT0002', 0, 0, 0, 20, 'SP021', 0, 'CAT0002004', 0),
(84, 'SP021031', 'Quần Short', 'Đen', '31', 280000, 'Quần short MENSTA nhẹ, thoáng và thấm hút tốt, phù hợp khí hậu nóng ẩm. Chiều dài vừa gối, lưng thun có dây rút thoải mái, túi xéo trước và túi sau tiện dụng. Chất liệu mềm, có độ co giãn giúp vận động tự do khi dạo phố, du lịch hay tập luyện nhẹ. Dễ phối với áo thun/polo và giày thể thao để tạo set đồ năng động.', '4af3839480804187ac0298484ae56c29.jpg', 'CAT0002', 0, 0, 0, 20, 'SP021', 0, 'CAT0002004', 0),
(85, 'SP021032', 'Quần Short', 'Đen', '32', 280000, 'Quần short MENSTA nhẹ, thoáng và thấm hút tốt, phù hợp khí hậu nóng ẩm. Chiều dài vừa gối, lưng thun có dây rút thoải mái, túi xéo trước và túi sau tiện dụng. Chất liệu mềm, có độ co giãn giúp vận động tự do khi dạo phố, du lịch hay tập luyện nhẹ. Dễ phối với áo thun/polo và giày thể thao để tạo set đồ năng động.', '4af3839480804187ac0298484ae56c29.jpg', 'CAT0002', 0, 0, 0, 20, 'SP021', 0, 'CAT0002004', 0),
(86, 'SP021033', 'Quần Short', 'Đen', '33', 280000, 'Quần short MENSTA nhẹ, thoáng và thấm hút tốt, phù hợp khí hậu nóng ẩm. Chiều dài vừa gối, lưng thun có dây rút thoải mái, túi xéo trước và túi sau tiện dụng. Chất liệu mềm, có độ co giãn giúp vận động tự do khi dạo phố, du lịch hay tập luyện nhẹ. Dễ phối với áo thun/polo và giày thể thao để tạo set đồ năng động.', '4af3839480804187ac0298484ae56c29.jpg', 'CAT0002', 0, 0, 0, 20, 'SP021', 0, 'CAT0002004', 0),
(87, 'SP021034', 'Quần Short', 'Đen', '34', 280000, 'Quần short MENSTA nhẹ, thoáng và thấm hút tốt, phù hợp khí hậu nóng ẩm. Chiều dài vừa gối, lưng thun có dây rút thoải mái, túi xéo trước và túi sau tiện dụng. Chất liệu mềm, có độ co giãn giúp vận động tự do khi dạo phố, du lịch hay tập luyện nhẹ. Dễ phối với áo thun/polo và giày thể thao để tạo set đồ năng động.', '4af3839480804187ac0298484ae56c29.jpg', 'CAT0002', 0, 0, 0, 20, 'SP021', 0, 'CAT0002004', 0),
(88, 'SP022028', 'Quần Kaki', 'Đen', '28', 330000, 'Quần kaki dệt twill mềm, ít nhăn, co giãn nhẹ cho chuyển động linh hoạt. Form slim/regular gọn gàng, màu sắc trung tính dễ phối, túi chéo trước và túi paspo sau giữ phom sạch sẽ. Phù hợp đi làm lẫn đi chơi, phối tốt với polo, sơ mi hoặc áo thun. Bảo quản: giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh; phơi mát, ủi nhiệt vừa theo hướng sợi để giữ nếp.', '9d3fa836df4b4c4ab0101a7406b75854.jpg', 'CAT0002', 0, 1, 0, 20, 'SP022', 1, 'CAT0002002', 0),
(89, 'SP022029', 'Quần Kaki', 'Đen', '29', 330000, 'Quần kaki dệt twill mềm, ít nhăn, co giãn nhẹ cho chuyển động linh hoạt. Form slim/regular gọn gàng, màu sắc trung tính dễ phối, túi chéo trước và túi paspo sau giữ phom sạch sẽ. Phù hợp đi làm lẫn đi chơi, phối tốt với polo, sơ mi hoặc áo thun. Bảo quản: giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh; phơi mát, ủi nhiệt vừa theo hướng sợi để giữ nếp.', '9d3fa836df4b4c4ab0101a7406b75854.jpg', 'CAT0002', 0, 1, 0, 20, 'SP022', 0, 'CAT0002002', 0),
(90, 'SP022030', 'Quần Kaki', 'Đen', '30', 330000, 'Quần kaki dệt twill mềm, ít nhăn, co giãn nhẹ cho chuyển động linh hoạt. Form slim/regular gọn gàng, màu sắc trung tính dễ phối, túi chéo trước và túi paspo sau giữ phom sạch sẽ. Phù hợp đi làm lẫn đi chơi, phối tốt với polo, sơ mi hoặc áo thun. Bảo quản: giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh; phơi mát, ủi nhiệt vừa theo hướng sợi để giữ nếp.', '9d3fa836df4b4c4ab0101a7406b75854.jpg', 'CAT0002', 0, 1, 0, 20, 'SP022', 0, 'CAT0002002', 0),
(91, 'SP022031', 'Quần Kaki', 'Đen', '31', 330000, 'Quần kaki dệt twill mềm, ít nhăn, co giãn nhẹ cho chuyển động linh hoạt. Form slim/regular gọn gàng, màu sắc trung tính dễ phối, túi chéo trước và túi paspo sau giữ phom sạch sẽ. Phù hợp đi làm lẫn đi chơi, phối tốt với polo, sơ mi hoặc áo thun. Bảo quản: giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh; phơi mát, ủi nhiệt vừa theo hướng sợi để giữ nếp.', '9d3fa836df4b4c4ab0101a7406b75854.jpg', 'CAT0002', 0, 1, 0, 20, 'SP022', 0, 'CAT0002002', 0),
(92, 'SP022032', 'Quần Kaki', 'Đen', '32', 330000, 'Quần kaki dệt twill mềm, ít nhăn, co giãn nhẹ cho chuyển động linh hoạt. Form slim/regular gọn gàng, màu sắc trung tính dễ phối, túi chéo trước và túi paspo sau giữ phom sạch sẽ. Phù hợp đi làm lẫn đi chơi, phối tốt với polo, sơ mi hoặc áo thun. Bảo quản: giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh; phơi mát, ủi nhiệt vừa theo hướng sợi để giữ nếp.', '9d3fa836df4b4c4ab0101a7406b75854.jpg', 'CAT0002', 0, 1, 0, 20, 'SP022', 0, 'CAT0002002', 0),
(93, 'SP022033', 'Quần Kaki', 'Đen', '33', 330000, 'Quần kaki dệt twill mềm, ít nhăn, co giãn nhẹ cho chuyển động linh hoạt. Form slim/regular gọn gàng, màu sắc trung tính dễ phối, túi chéo trước và túi paspo sau giữ phom sạch sẽ. Phù hợp đi làm lẫn đi chơi, phối tốt với polo, sơ mi hoặc áo thun. Bảo quản: giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh; phơi mát, ủi nhiệt vừa theo hướng sợi để giữ nếp.', '9d3fa836df4b4c4ab0101a7406b75854.jpg', 'CAT0002', 0, 1, 0, 20, 'SP022', 0, 'CAT0002002', 0),
(94, 'SP022034', 'Quần Kaki', 'Đen', '34', 330000, 'Quần kaki dệt twill mềm, ít nhăn, co giãn nhẹ cho chuyển động linh hoạt. Form slim/regular gọn gàng, màu sắc trung tính dễ phối, túi chéo trước và túi paspo sau giữ phom sạch sẽ. Phù hợp đi làm lẫn đi chơi, phối tốt với polo, sơ mi hoặc áo thun. Bảo quản: giặt máy chế độ nhẹ, lộn trái, không dùng chất tẩy mạnh; phơi mát, ủi nhiệt vừa theo hướng sợi để giữ nếp.', '9d3fa836df4b4c4ab0101a7406b75854.jpg', 'CAT0002', 0, 1, 0, 20, 'SP022', 0, 'CAT0002002', 0),
(95, 'SP0230S', 'Áo Khoác', 'Xám Trắng', 'S', 420000, 'Áo khoác nhẹ đa dụng cho thời tiết mát hoặc phòng điều hòa, chất vải dày vừa chống gió nhẹ và giữ ấm tốt, bề mặt êm ít bám bụi. Khóa kéo/bấm mượt, túi tiện dụng và đường cắt may gọn giúp tổng thể đứng dáng, dễ layer với áo thun hoặc polo. Phù hợp đi làm, đi chơi, du lịch. Khuyến nghị giặt tay hoặc giặt máy với túi giặt ở chế độ nhẹ, không tẩy, phơi mát và tránh sấy nhiệt cao.', 'd93530509b364658ae99c68a41f89cf0.jpg', 'CAT0001', 0, 1, 0, 20, 'SP023', 1, 'CAT0001003', 0);
INSERT INTO `products` (`id`, `product_id`, `product_name`, `color`, `size`, `price`, `description`, `image`, `category_code`, `is_hot`, `is_new`, `is_outsale`, `stock_quantity`, `product_group`, `is_main`, `type_id`, `is_deleted`) VALUES
(96, 'SP0230M', 'Áo Khoác', 'Xám Trắng', 'M', 420000, 'Áo khoác nhẹ đa dụng cho thời tiết mát hoặc phòng điều hòa, chất vải dày vừa chống gió nhẹ và giữ ấm tốt, bề mặt êm ít bám bụi. Khóa kéo/bấm mượt, túi tiện dụng và đường cắt may gọn giúp tổng thể đứng dáng, dễ layer với áo thun hoặc polo. Phù hợp đi làm, đi chơi, du lịch. Khuyến nghị giặt tay hoặc giặt máy với túi giặt ở chế độ nhẹ, không tẩy, phơi mát và tránh sấy nhiệt cao.', 'd93530509b364658ae99c68a41f89cf0.jpg', 'CAT0001', 0, 1, 0, 20, 'SP023', 0, 'CAT0001003', 0),
(97, 'SP0230L', 'Áo Khoác', 'Xám Trắng', 'L', 420000, 'Áo khoác nhẹ đa dụng cho thời tiết mát hoặc phòng điều hòa, chất vải dày vừa chống gió nhẹ và giữ ấm tốt, bề mặt êm ít bám bụi. Khóa kéo/bấm mượt, túi tiện dụng và đường cắt may gọn giúp tổng thể đứng dáng, dễ layer với áo thun hoặc polo. Phù hợp đi làm, đi chơi, du lịch. Khuyến nghị giặt tay hoặc giặt máy với túi giặt ở chế độ nhẹ, không tẩy, phơi mát và tránh sấy nhiệt cao.', 'd93530509b364658ae99c68a41f89cf0.jpg', 'CAT0001', 0, 1, 0, 20, 'SP023', 0, 'CAT0001003', 0),
(98, 'SP0230XL', 'Áo Khoác', 'Xám Trắng', 'XL', 420000, 'Áo khoác nhẹ đa dụng cho thời tiết mát hoặc phòng điều hòa, chất vải dày vừa chống gió nhẹ và giữ ấm tốt, bề mặt êm ít bám bụi. Khóa kéo/bấm mượt, túi tiện dụng và đường cắt may gọn giúp tổng thể đứng dáng, dễ layer với áo thun hoặc polo. Phù hợp đi làm, đi chơi, du lịch. Khuyến nghị giặt tay hoặc giặt máy với túi giặt ở chế độ nhẹ, không tẩy, phơi mát và tránh sấy nhiệt cao.', 'd93530509b364658ae99c68a41f89cf0.jpg', 'CAT0001', 0, 1, 0, 20, 'SP023', 0, 'CAT0001003', 0),
(99, 'SP0240S', 'Áo Thun', 'Nâu', 'S', 240000, 'Áo thun MENSTA được may từ chất liệu cotton mềm mịn phối sợi co giãn (95% cotton, 5% spandex) cho cảm giác thoáng mát, thấm hút mồ hôi và đàn hồi 4 chiều, giữ form tốt sau nhiều lần giặt. Phom Regular dễ mặc, vai áo can chắc chắn, đường may coverstitch hạn chế bai dão. Cổ tròn ôm vừa, không bó; bo tay gọn gàng; bảng size chuẩn vóc dáng người Việt. Thiết kế tối giản, màu sắc cơ bản dễ phối với quần jeans, chino hoặc short cho cả đi học, đi làm lẫn dạo phố. Hướng dẫn bảo quản: giặt máy chế độ nhẹ, lộn trái, không giặt chung đồ dễ phai, phơi nơi thoáng mát, ủi ở mức nhiệt thấp.', 'd215667ea77a49b4b4d2bd3a511d025c.jpg', 'CAT0001', 0, 0, 0, 15, 'SP024', 1, 'CAT0001004', 0),
(100, 'SP0240M', 'Áo Thun', 'Nâu', 'M', 240000, 'Áo thun MENSTA được may từ chất liệu cotton mềm mịn phối sợi co giãn (95% cotton, 5% spandex) cho cảm giác thoáng mát, thấm hút mồ hôi và đàn hồi 4 chiều, giữ form tốt sau nhiều lần giặt. Phom Regular dễ mặc, vai áo can chắc chắn, đường may coverstitch hạn chế bai dão. Cổ tròn ôm vừa, không bó; bo tay gọn gàng; bảng size chuẩn vóc dáng người Việt. Thiết kế tối giản, màu sắc cơ bản dễ phối với quần jeans, chino hoặc short cho cả đi học, đi làm lẫn dạo phố. Hướng dẫn bảo quản: giặt máy chế độ nhẹ, lộn trái, không giặt chung đồ dễ phai, phơi nơi thoáng mát, ủi ở mức nhiệt thấp.', 'd215667ea77a49b4b4d2bd3a511d025c.jpg', 'CAT0001', 0, 0, 0, 15, 'SP024', 0, 'CAT0001004', 0),
(101, 'SP0240L', 'Áo Thun', 'Nâu', 'L', 240000, 'Áo thun MENSTA được may từ chất liệu cotton mềm mịn phối sợi co giãn (95% cotton, 5% spandex) cho cảm giác thoáng mát, thấm hút mồ hôi và đàn hồi 4 chiều, giữ form tốt sau nhiều lần giặt. Phom Regular dễ mặc, vai áo can chắc chắn, đường may coverstitch hạn chế bai dão. Cổ tròn ôm vừa, không bó; bo tay gọn gàng; bảng size chuẩn vóc dáng người Việt. Thiết kế tối giản, màu sắc cơ bản dễ phối với quần jeans, chino hoặc short cho cả đi học, đi làm lẫn dạo phố. Hướng dẫn bảo quản: giặt máy chế độ nhẹ, lộn trái, không giặt chung đồ dễ phai, phơi nơi thoáng mát, ủi ở mức nhiệt thấp.', 'd215667ea77a49b4b4d2bd3a511d025c.jpg', 'CAT0001', 0, 0, 0, 15, 'SP024', 0, 'CAT0001004', 0),
(102, 'SP0240XL', 'Áo Thun', 'Nâu', 'XL', 240000, 'Áo thun MENSTA được may từ chất liệu cotton mềm mịn phối sợi co giãn (95% cotton, 5% spandex) cho cảm giác thoáng mát, thấm hút mồ hôi và đàn hồi 4 chiều, giữ form tốt sau nhiều lần giặt. Phom Regular dễ mặc, vai áo can chắc chắn, đường may coverstitch hạn chế bai dão. Cổ tròn ôm vừa, không bó; bo tay gọn gàng; bảng size chuẩn vóc dáng người Việt. Thiết kế tối giản, màu sắc cơ bản dễ phối với quần jeans, chino hoặc short cho cả đi học, đi làm lẫn dạo phố. Hướng dẫn bảo quản: giặt máy chế độ nhẹ, lộn trái, không giặt chung đồ dễ phai, phơi nơi thoáng mát, ủi ở mức nhiệt thấp.', 'd215667ea77a49b4b4d2bd3a511d025c.jpg', 'CAT0001', 0, 0, 0, 15, 'SP024', 0, 'CAT0001004', 0),
(103, 'SP025028', 'Quần Tây', 'Be', '28', 520000, 'Quần tây phom gọn gàng, lưng vừa, ống đứng dễ mặc cho môi trường công sở và sự kiện. Chất vải pha co giãn nhẹ (poly–viscose–spandex) ít nhăn, đổ nếp đẹp, giữ form tốt cả ngày. Lưng trong ráp băng chống trượt áo sơ mi, phần cạp và ly được may tinh gọn, túi trước sau lót mát, không cộm. Dễ phối với sơ mi, blazer hoặc polo lịch sự. Bảo quản: giặt máy chế độ nhẹ hoặc giặt tay, lộn trái, không tẩy mạnh; phơi mát trên móc kẹp ly, ủi nhiệt vừa theo chất liệu.', '2f7e8a935b5b43d39550759f794fd7fa.jpg', 'CAT0002', 0, 0, 0, 15, 'SP025', 1, 'CAT0002001', 0),
(104, 'SP025029', 'Quần Tây', 'Be', '29', 520000, 'Quần tây phom gọn gàng, lưng vừa, ống đứng dễ mặc cho môi trường công sở và sự kiện. Chất vải pha co giãn nhẹ (poly–viscose–spandex) ít nhăn, đổ nếp đẹp, giữ form tốt cả ngày. Lưng trong ráp băng chống trượt áo sơ mi, phần cạp và ly được may tinh gọn, túi trước sau lót mát, không cộm. Dễ phối với sơ mi, blazer hoặc polo lịch sự. Bảo quản: giặt máy chế độ nhẹ hoặc giặt tay, lộn trái, không tẩy mạnh; phơi mát trên móc kẹp ly, ủi nhiệt vừa theo chất liệu.', '2f7e8a935b5b43d39550759f794fd7fa.jpg', 'CAT0002', 0, 0, 0, 15, 'SP025', 0, 'CAT0002001', 0),
(105, 'SP025030', 'Quần Tây', 'Be', '30', 520000, 'Quần tây phom gọn gàng, lưng vừa, ống đứng dễ mặc cho môi trường công sở và sự kiện. Chất vải pha co giãn nhẹ (poly–viscose–spandex) ít nhăn, đổ nếp đẹp, giữ form tốt cả ngày. Lưng trong ráp băng chống trượt áo sơ mi, phần cạp và ly được may tinh gọn, túi trước sau lót mát, không cộm. Dễ phối với sơ mi, blazer hoặc polo lịch sự. Bảo quản: giặt máy chế độ nhẹ hoặc giặt tay, lộn trái, không tẩy mạnh; phơi mát trên móc kẹp ly, ủi nhiệt vừa theo chất liệu.', '2f7e8a935b5b43d39550759f794fd7fa.jpg', 'CAT0002', 0, 0, 0, 15, 'SP025', 0, 'CAT0002001', 0),
(106, 'SP025031', 'Quần Tây', 'Be', '31', 520000, 'Quần tây phom gọn gàng, lưng vừa, ống đứng dễ mặc cho môi trường công sở và sự kiện. Chất vải pha co giãn nhẹ (poly–viscose–spandex) ít nhăn, đổ nếp đẹp, giữ form tốt cả ngày. Lưng trong ráp băng chống trượt áo sơ mi, phần cạp và ly được may tinh gọn, túi trước sau lót mát, không cộm. Dễ phối với sơ mi, blazer hoặc polo lịch sự. Bảo quản: giặt máy chế độ nhẹ hoặc giặt tay, lộn trái, không tẩy mạnh; phơi mát trên móc kẹp ly, ủi nhiệt vừa theo chất liệu.', '2f7e8a935b5b43d39550759f794fd7fa.jpg', 'CAT0002', 0, 0, 0, 15, 'SP025', 0, 'CAT0002001', 0),
(107, 'SP025032', 'Quần Tây', 'Be', '32', 520000, 'Quần tây phom gọn gàng, lưng vừa, ống đứng dễ mặc cho môi trường công sở và sự kiện. Chất vải pha co giãn nhẹ (poly–viscose–spandex) ít nhăn, đổ nếp đẹp, giữ form tốt cả ngày. Lưng trong ráp băng chống trượt áo sơ mi, phần cạp và ly được may tinh gọn, túi trước sau lót mát, không cộm. Dễ phối với sơ mi, blazer hoặc polo lịch sự. Bảo quản: giặt máy chế độ nhẹ hoặc giặt tay, lộn trái, không tẩy mạnh; phơi mát trên móc kẹp ly, ủi nhiệt vừa theo chất liệu.', '2f7e8a935b5b43d39550759f794fd7fa.jpg', 'CAT0002', 0, 0, 0, 15, 'SP025', 0, 'CAT0002001', 0),
(108, 'SP025033', 'Quần Tây', 'Be', '33', 520000, 'Quần tây phom gọn gàng, lưng vừa, ống đứng dễ mặc cho môi trường công sở và sự kiện. Chất vải pha co giãn nhẹ (poly–viscose–spandex) ít nhăn, đổ nếp đẹp, giữ form tốt cả ngày. Lưng trong ráp băng chống trượt áo sơ mi, phần cạp và ly được may tinh gọn, túi trước sau lót mát, không cộm. Dễ phối với sơ mi, blazer hoặc polo lịch sự. Bảo quản: giặt máy chế độ nhẹ hoặc giặt tay, lộn trái, không tẩy mạnh; phơi mát trên móc kẹp ly, ủi nhiệt vừa theo chất liệu.', '2f7e8a935b5b43d39550759f794fd7fa.jpg', 'CAT0002', 0, 0, 0, 15, 'SP025', 0, 'CAT0002001', 0),
(109, 'SP025034', 'Quần Tây', 'Be', '34', 520000, 'Quần tây phom gọn gàng, lưng vừa, ống đứng dễ mặc cho môi trường công sở và sự kiện. Chất vải pha co giãn nhẹ (poly–viscose–spandex) ít nhăn, đổ nếp đẹp, giữ form tốt cả ngày. Lưng trong ráp băng chống trượt áo sơ mi, phần cạp và ly được may tinh gọn, túi trước sau lót mát, không cộm. Dễ phối với sơ mi, blazer hoặc polo lịch sự. Bảo quản: giặt máy chế độ nhẹ hoặc giặt tay, lộn trái, không tẩy mạnh; phơi mát trên móc kẹp ly, ủi nhiệt vừa theo chất liệu.', '2f7e8a935b5b43d39550759f794fd7fa.jpg', 'CAT0002', 0, 0, 0, 15, 'SP025', 0, 'CAT0002001', 0);

-- --------------------------------------------------------

--
-- Table structure for table `product_types`
--

CREATE TABLE `product_types` (
  `type_id` varchar(10) NOT NULL,
  `type_name` varchar(100) DEFAULT NULL,
  `category_code` varchar(10) DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `product_types`
--

INSERT INTO `product_types` (`type_id`, `type_name`, `category_code`, `sort_order`) VALUES
('CAT0001001', 'Áo Polo', 'CAT0001', 1),
('CAT0001003', 'Áo Khoác', 'CAT0001', 3),
('CAT0001004', 'Áo Thun', 'CAT0001', 0),
('CAT0001005', 'Áo Sơ Mi', 'CAT0001', 0),
('CAT0002001', 'Quần Tây', 'CAT0002', 0),
('CAT0002002', 'Quần Kaki', 'CAT0002', 1),
('CAT0002003', 'Quần Jean', 'CAT0002', 0),
('CAT0002004', 'Quần Short', 'CAT0002', 0),
('CAT0003001', 'Ví', 'CAT0003', 0),
('CAT0003002', 'Cà Vạt & Nơ', 'CAT0003', 1),
('CAT0003003', 'Thắt Lưng', 'CAT0003', 2),
('CAT0003004', 'Nón', 'CAT0003', 3);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `accounts`
--
ALTER TABLE `accounts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_accounts_account_id` (`account_id`),
  ADD UNIQUE KEY `uk_accounts_username` (`username`),
  ADD KEY `idx_accounts_customer_id` (`customer_id`);

--
-- Indexes for table `categories`
--
ALTER TABLE `categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_categories_code` (`category_code`);

--
-- Indexes for table `customers`
--
ALTER TABLE `customers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_customers_customer_id` (`customer_id`),
  ADD UNIQUE KEY `uk_customers_email` (`email`);

--
-- Indexes for table `invoices`
--
ALTER TABLE `invoices`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`order_id`);

--
-- Indexes for table `order_details`
--
ALTER TABLE `order_details`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_od_product_id` (`product_id`);

--
-- Indexes for table `products`
--
ALTER TABLE `products`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uk_products_product_id` (`product_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `accounts`
--
ALTER TABLE `accounts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `categories`
--
ALTER TABLE `categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `customers`
--
ALTER TABLE `customers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `invoices`
--
ALTER TABLE `invoices`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `order_details`
--
ALTER TABLE `order_details`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `products`
--
ALTER TABLE `products`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=110;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `accounts`
--
ALTER TABLE `accounts`
  ADD CONSTRAINT `fk_accounts_customer` FOREIGN KEY (`customer_id`) REFERENCES `customers` (`customer_id`) ON UPDATE CASCADE;

--
-- Constraints for table `order_details`
--
ALTER TABLE `order_details`
  ADD CONSTRAINT `fk_od_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`product_id`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
