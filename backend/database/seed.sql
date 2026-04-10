USE tim_giup_viec;

-- Mật khẩu dùng chung cho tất cả các user mẫu là: 123456
-- Đã đổi sang lưu văn bản thô theo yêu cầu
SET @pwdHash = '123456';  

-- Xóa dữ liệu cũ nếu chạy lại nhiều lần (chú ý foreign key)
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE DANH_GIA;
TRUNCATE TABLE HOA_DON;
TRUNCATE TABLE CONG_VIEC;
TRUNCATE TABLE DICH_VU;
TRUNCATE TABLE NGUOI_GIUP_VIEC;
TRUNCATE TABLE NGUOI_DUNG;
SET FOREIGN_KEY_CHECKS = 1;

-- Seed Data NGUOI_DUNG - Admin + Khách hàng + Người giúp việc
INSERT INTO NGUOI_DUNG (id, ho_ten, email, mat_khau, so_dien_thoai, dia_chi, vai_tro, trang_thai_tai_khoan) VALUES
(1, 'Admin Quản Trị', 'admin@example.com', @pwdHash, '0901234567', 'Trụ sở', 'admin', 'hoat_dong'),
(2, 'Trần Khách Hàng', 'khach1@example.com', @pwdHash, '0912345678', 'Quận 1, TP.HCM', 'customer', 'hoat_dong'),
(3, 'Lê Thị Khách', 'khach2@example.com', @pwdHash, '0923456789', 'Quận 5, TP.HCM', 'customer', 'hoat_dong'),
(4, 'Võ Văn An', 'khach3@example.com', @pwdHash, '0934567890', 'Quận 3, TP.HCM', 'customer', 'hoat_dong'),
(5, 'Ngô Thị Bình', 'khach4@example.com', @pwdHash, '0945678901', 'Quận 7, TP.HCM', 'customer', 'hoat_dong'),
(6, 'Tạ Minh Châu', 'khach5@example.com', @pwdHash, '0956789012', 'Quận 2, TP.HCM', 'customer', 'hoat_dong'),
(7, 'Dương Hữu Đạt', 'khach6@example.com', @pwdHash, '0967890123', 'Bình Thạnh, TP.HCM', 'customer', 'hoat_dong'),
(8, 'Hoàng Thị Hương', 'khach7@example.com', @pwdHash, '0978901234', 'Quận 4, TP.HCM', 'customer', 'hoat_dong'),
(9, 'Phan Văn Kiên', 'khach8@example.com', @pwdHash, '0989012345', 'Quận 11, TP.HCM', 'customer', 'hoat_dong'),
(10, 'Trương Thị Liên', 'khach9@example.com', @pwdHash, '0990123456', 'Quận 6, TP.HCM', 'customer', 'hoat_dong'),
(11, 'Bùi Văn Mạnh', 'khach10@example.com', @pwdHash, '0901234568', 'Quận 8, TP.HCM', 'customer', 'hoat_dong'),
(12, 'Cao Thị Nhi', 'khach11@example.com', @pwdHash, '0912345679', 'Quận 12, TP.HCM', 'customer', 'hoat_dong'),
(13, 'Đặng Văn Ơn', 'khach12@example.com', @pwdHash, '0923456790', 'Quận 9, TP.HCM', 'customer', 'hoat_dong'),
(14, 'Phương Thị Phượng', 'khach13@example.com', @pwdHash, '0934567891', 'Quận 10, TP.HCM', 'customer', 'hoat_dong'),
(15, 'Quang Văn Quý', 'khach14@example.com', @pwdHash, '0945678902', 'Quận 13, TP.HCM', 'customer', 'hoat_dong'),
(16, 'Sơn Thị Ri', 'khach15@example.com', @pwdHash, '0956789013', 'Cầu Giấy, Hà Nội', 'customer', 'hoat_dong'),
(17, 'Tú Văn Sâm', 'khach16@example.com', @pwdHash, '0967890124', 'Ba Đình, Hà Nội', 'customer', 'hoat_dong'),
(18, 'Uyên Thị Thắng', 'khach17@example.com', @pwdHash, '0978901235', 'Hoàn Kiếm, Hà Nội', 'customer', 'hoat_dong'),
(19, 'Vũ Văn Tùng', 'khach18@example.com', @pwdHash, '0989012346', 'Thanh Xuân, Hà Nội', 'customer', 'hoat_dong'),
(20, 'Xuyên Thị Uyển', 'khach19@example.com', @pwdHash, '0990123457', 'Hải Châu, Đà Nẵng', 'customer', 'hoat_dong'),
(21, 'Yến Văn Vân', 'khach20@example.com', @pwdHash, '0901234569', 'Thanh Khê, Đà Nẵng', 'customer', 'hoat_dong'),
(22, 'Nguyễn Giúp Việc', 'helper1@example.com', @pwdHash, '0934567890', 'Bình Thạnh, TP.HCM', 'helper', 'hoat_dong'),
(23, 'Phạm Chuyên Môn', 'helper2@example.com', @pwdHash, '0945678901', 'Quận 3, TP.HCM', 'helper', 'hoat_dong'),
(24, 'Ngô Thu Hương', 'helper3@example.com', @pwdHash, '0956789012', 'Quận 1, TP.HCM', 'helper', 'hoat_dong'),
(25, 'Trần Thị Huệ', 'helper4@example.com', @pwdHash, '0967890123', 'Quận 5, TP.HCM', 'helper', 'hoat_dong'),
(26, 'Vũ Minh Khánh', 'helper5@example.com', @pwdHash, '0978901234', 'Quận 2, TP.HCM', 'helper', 'hoat_dong'),
(27, 'Đỗ Thị Linh', 'helper6@example.com', @pwdHash, '0989012345', 'Quận 7, TP.HCM', 'helper', 'hoat_dong'),
(28, 'Hoàng Văn Mạnh', 'helper7@example.com', @pwdHash, '0990123456', 'Quận 4, TP.HCM', 'helper', 'hoat_dong'),
(29, 'Phan Thị Ngọc', 'helper8@example.com', @pwdHash, '0901234570', 'Quận 11, TP.HCM', 'helper', 'hoat_dong'),
(30, 'Bùi Văn Phúc', 'helper9@example.com', @pwdHash, '0912345680', 'Quận 6, TP.HCM', 'helper', 'hoat_dong'),
(31, 'Cao Thị Quỳnh', 'helper10@example.com', @pwdHash, '0923456791', 'Quận 8, TP.HCM', 'helper', 'hoat_dong'),
(32, 'Đặng Hữu Riêng', 'helper11@example.com', @pwdHash, '0934567892', 'Quận 12, TP.HCM', 'helper', 'hoat_dong'),
(33, 'Phương Văn Sơn', 'helper12@example.com', @pwdHash, '0945678903', 'Quận 9, TP.HCM', 'helper', 'hoat_dong'),
(34, 'Quang Thị Tâm', 'helper13@example.com', @pwdHash, '0956789014', 'Cầu Giấy, Hà Nội', 'helper', 'hoat_dong'),
(35, 'Sơn Văn Uyên', 'helper14@example.com', @pwdHash, '0967890125', 'Ba Đình, Hà Nội', 'helper', 'hoat_dong'),
(36, 'Tú Thị Vân', 'helper15@example.com', @pwdHash, '0978901236', 'Hoàn Kiếm, Hà Nội', 'helper', 'hoat_dong'),
(37, 'Uyên Văn Xứ', 'helper16@example.com', @pwdHash, '0989012347', 'Hải Châu, Đà Nẵng', 'helper', 'hoat_dong'),
(38, 'Vũ Thị Yến', 'helper17@example.com', @pwdHash, '0990123458', 'Thanh Khê, Đà Nẵng', 'helper', 'hoat_dong');

-- Seed Data NGUOI_GIUP_VIEC
INSERT INTO NGUOI_GIUP_VIEC (id, nguoi_dung_id, ky_nang, trang_thai, diem_trung_binh) VALUES
(1, 22, 'Dọn dẹp nhà cửa, Nấu ăn, Chăm sóc người già', 'san_sang', 4.5),
(2, 23, 'Trông trẻ, Dọn dẹp theo giờ, Giặt ủi', 'san_sang', 5.0),
(3, 24, 'Dọn dẹp phòng khách, bếp, giặt giũ', 'san_sang', 4.8),
(4, 25, 'Nấu ăn, chợ, chuẩn bị bữa ăn', 'dang_ban', 4.7),
(5, 26, 'Trông trẻ em, dạy kỹ năng sống', 'san_sang', 4.9),
(6, 27, 'Chăm sóc người già, hỗ trợ sinh hoạt', 'san_sang', 4.6),
(7, 28, 'Dọn dẹp tổng vệ sinh, làm vườn', 'san_sang', 4.4),
(8, 29, 'Giặt ủi, chăm sóc quần áo', 'san_sang', 4.8),
(9, 30, 'Nấu ăn Á, nấu ăn tây, chế biến', 'dang_ban', 4.7),
(10, 31, 'Trông trẻ sơ sinh, em bé nhỏ', 'san_sang', 5.0),
(11, 32, 'Chăm sóc tổng hợp, dọn dẹp sâu', 'san_sang', 4.5),
(12, 33, 'Nào nước uống, vệ sinh cá nhân, hỗ trợ', 'san_sang', 4.3),
(13, 34, 'Dọn dẹp hàng ngày, chăm sóc về sinh', 'san_sang', 4.6),
(14, 35, 'Nấu ăn chay, ăn kiêng đặc biệt', 'san_sang', 4.9),
(15, 36, 'Trông trẻ tuổi học đường, làm bài tập', 'san_sang', 4.7),
(16, 37, 'Chăm sóc người cao tuổi, dạn dỗ', 'san_sang', 4.8),
(17, 38, 'Dọn dẹp toàn bộ nhà, tổng vệ sinh', 'san_sang', 4.4);

-- Seed Data DICH_VU
INSERT INTO DICH_VU (id, ten_dich_vu, mo_ta, gia_tham_khao) VALUES
(1, 'Dọn dẹp theo giờ', 'Dọn dẹp phòng khách, bếp, nhà vệ sinh', 60000.00),
(2, 'Nấu ăn tại nhà', 'Đi chợ và nấu bữa cơm gia đình tiêu chuẩn', 80000.00),
(3, 'Trông trẻ', 'Cho ăn, dỗ ngủ, trông trẻ vắng cha mẹ', 100000.00),
(4, 'Tổng vệ sinh', 'Tổng vệ sinh mới xây hoặc lâu ngày chưa dọn', 250000.00),
(5, 'Giặt ủi', 'Giặt, phơi, ủi quần áo sạch sẽ', 50000.00),
(6, 'Chăm sóc người già', 'Hỗ trợ sinh hoạt, y tế cơ bản cho người cao tuổi', 120000.00),
(7, 'Làm vườn, cây cảnh', 'Chăm sóc, tưới nước, cắt tỏa cây cảnh', 70000.00),
(8, 'Nấu ăn chay', 'Nấu ăn chay theo yêu cầu riêng của khách', 90000.00);

-- Seed Data CONG_VIEC (50+ records)
INSERT INTO CONG_VIEC (id, khach_hang_id, nguoi_giup_viec_id, dich_vu_id, thoi_gian_bat_dau, dia_chi_lam_viec, trang_thai, tong_tien, ghi_chu) VALUES
(1, 2, 1, 1, '2024-01-10 08:00:00', '123 Đường Nguyễn Trãi, Quận 1, TP.HCM', 'HOAN_THANH', 60000.00, 'Cần dọn kỹ phòng khách'),
(2, 3, 2, 3, '2024-01-11 14:00:00', '456 Đường Lê Lợi, Quận 5, TP.HCM', 'HOAN_THANH', 100000.00, 'Bé 2 tuổi, rất xinh'),
(3, 2, 3, 2, '2024-01-12 09:00:00', '789 Đường Trần Hưng Đạo, Quận 1, TP.HCM', 'HOAN_THANH', 80000.00, 'Nấu canh chua cá'),
(4, 4, 4, 4, '2024-01-13 07:00:00', '321 Nguyễn Huệ, Quận 3, TP.HCM', 'DA_NHAN', 250000.00, 'Tổng vệ sinh sâu'),
(5, 5, 5, 3, '2024-01-14 15:00:00', '654 Hoàng Sa, Quận 7, TP.HCM', 'DANG_LAM', 100000.00, 'Trông bé, đưa đón'),
(6, 6, 1, 1, '2024-01-15 10:00:00', '987 Bà Triệu, Quận 2, TP.HCM', 'CHO_XAC_NHAN', 60000.00, 'Dọn nhanh chóng'),
(7, 7, 2, 5, '2024-01-16 08:00:00', '246 Pasteuer, Bình Thạnh, TP.HCM', 'HOAN_THANH', 50000.00, 'Giặt ủi áo sơ mi'),
(8, 8, 3, 2, '2024-01-17 11:00:00', '135 Calmette, Quận 1, TP.HCM', 'HOAN_THANH', 80000.00, 'Nấu cơm tấm'),
(9, 9, 4, 6, '2024-01-18 09:00:00', '468 Ngô Gia Tự, Quận 4, TP.HCM', 'DA_NHAN', 120000.00, 'Chăm sóc dì già'),
(10, 10, 5, 1, '2024-01-19 13:00:00', '579 Võ Thị Sáu, Quận 11, TP.HCM', 'CHO_XAC_NHAN', 60000.00, 'Dọn phòng ngủ'),
(11, 11, 1, 3, '2024-01-20 14:30:00', '802 Đinh Tiên Hoàng, Quận 6, TP.HCM', 'HOAN_THANH', 100000.00, 'Trông cặp bé sinh đôi'),
(12, 12, 2, 2, '2024-01-21 10:00:00', '913 Phạm Ngũ Lão, Quận 8, TP.HCM', 'HOAN_THANH', 80000.00, 'Nấu ăn đặc biệt'),
(13, 13, 3, 4, '2024-01-22 08:00:00', '024 Tạo Đàn, Quận 12, TP.HCM', 'DA_NHAN', 250000.00, 'Vệ sinh sau xây'),
(14, 14, 4, 5, '2024-01-23 15:00:00', '135 Ung Văn Khiêm, Quận 9, TP.HCM', 'DANG_LAM', 50000.00, 'Giặt áo vải khó'),
(15, 15, 5, 1, '2024-01-24 09:30:00', '246 Tây Thạnh, Quận 10, TP.HCM', 'CHO_XAC_NHAN', 60000.00, 'Lau kính cửa'),
(16, 16, 1, 2, '2024-01-25 11:00:00', '357 Quốc Hương, Quận 13, TP.HCM', 'HOAN_THANH', 80000.00, 'Nấu thực phẩm sạch'),
(17, 17, 2, 6, '2024-01-26 10:00:00', '468 Hoàng Văn Thụ, Cầu Giấy, Hà Nội', 'HOAN_THANH', 120000.00, 'Giúp ông bà sinh hoạt'),
(18, 18, 3, 3, '2024-01-27 13:00:00', '579 Nguyễn Trãi, Ba Đình, Hà Nội', 'DA_NHAN', 100000.00, 'Trông bé 3 tuổi'),
(19, 19, 4, 1, '2024-01-28 08:00:00', '690 Trần Duy Hưng, Hoàn Kiếm, Hà Nội', 'DANG_LAM', 60000.00, 'Dọn sạch bếp'),
(20, 20, 5, 7, '2024-01-29 12:00:00', '701 Lý Thường Kiệt, Thanh Xuân, Hà Nội', 'CHO_XAC_NHAN', 70000.00, 'Chăm sóc cây cảnh tại nhà'),
(21, 21, 1, 2, '2024-02-01 09:00:00', '812 Thiên Hương, Hải Châu, Đà Nẵng', 'HOAN_THANH', 80000.00, 'Nấu ăn cho buổi tiệc'),
(22, 2, 2, 4, '2024-02-02 07:00:00', '923 Lê Duẩn, Thanh Khê, Đà Nẵng', 'DA_NHAN', 250000.00, 'Sơn sửa sau dồn dát'),
(23, 3, 3, 5, '2024-02-03 16:00:00', '034 Hàng Dương, Quận 1, TP.HCM', 'DANG_LAM', 50000.00, 'Giặt ủi thường xuyên'),
(24, 4, 4, 1, '2024-02-04 08:30:00', '145 Pasteur, Quận 3, TP.HCM', 'CHO_XAC_NHAN', 60000.00, 'Dọn nhanh chóng ngay'),
(25, 5, 5, 3, '2024-02-05 14:00:00', '256 Ngô Tất Tố, Quận 5, TP.HCM', 'HOAN_THANH', 100000.00, 'Trông bé khi đi làm'),
(26, 6, 1, 2, '2024-02-06 10:00:00', '367 Cách Mạng Tháng 8, Quận 7, TP.HCM', 'HOAN_THANH', 80000.00, 'Nấu cơm chiều'),
(27, 7, 2, 6, '2024-02-07 09:00:00', '478 Lý Chính Thắng, Quận 2, TP.HCM', 'DA_NHAN', 120000.00, 'Chăm sóc bà hằng ngày'),
(28, 8, 3, 4, '2024-02-08 08:00:00', '589 Hương Lộ 2, Bình Thạnh, TP.HCM', 'DANG_LAM', 250000.00, 'Tổng vệ sinh'),
(29, 9, 4, 1, '2024-02-09 13:30:00', '690 Tây Sơn, Quận 1, TP.HCM', 'CHO_XAC_NHAN', 60000.00, 'Dọn văn phòng nhỏ'),
(30, 10, 5, 5, '2024-02-10 15:00:00', '701 Ngõ Hàng Ngang, Quận 4, TP.HCM', 'HOAN_THANH', 50000.00, 'Giặt ủi hằng tuần'),
(31, 11, 1, 3, '2024-02-11 14:00:00', '812 Bạch Dương, Quận 11, TP.HCM', 'HOAN_THANH', 100000.00, 'Trông bé 1 tuổi'),
(32, 12, 2, 2, '2024-02-12 11:00:00', '923 Đoàn Văn Bơ, Quận 6, TP.HCM', 'DA_NHAN', 80000.00, 'Nấu ăn hàng ngày'),
(33, 13, 3, 1, '2024-02-13 09:00:00', '034 Phạm Hùng, Quận 8, TP.HCM', 'DANG_LAM', 60000.00, 'Dọn sâu nhà'),
(34, 14, 4, 7, '2024-02-14 12:00:00', '145 Cao Lỗ, Quận 12, TP.HCM', 'CHO_XAC_NHAN', 70000.00, 'Làm vườn xanh'),
(35, 15, 5, 6, '2024-02-15 10:00:00', '256 Trung Sơn, Quận 9, TP.HCM', 'HOAN_THANH', 120000.00, 'Chăm sóc ông ngoại'),
(36, 16, 1, 2, '2024-02-16 09:30:00', '367 Bà Triệu, Quận 10, TP.HCM', 'HOAN_THANH', 80000.00, 'Nấu canh rau'),
(37, 17, 2, 3, '2024-02-17 15:00:00', '478 Hoàng Cầu, Quận 13, TP.HCM', 'DA_NHAN', 100000.00, 'Trông cháu 4 tuổi'),
(38, 18, 3, 5, '2024-02-18 16:00:00', '589 Liễu Giai, Cầu Giấy, Hà Nội', 'DANG_LAM', 50000.00, 'Giặt ủi quao'),
(39, 19, 4, 4, '2024-02-19 08:00:00', '690 Kim Mã, Ba Đình, Hà Nội', 'CHO_XAC_NHAN', 250000.00, 'Sửa chữa tổng'),
(40, 20, 5, 1, '2024-02-20 10:30:00', '701 Tây Hồ, Hoàn Kiếm, Hà Nội', 'HOAN_THANH', 60000.00, 'Dọn bếp'),
(41, 21, 1, 8, '2024-02-21 11:00:00', '812 Thanh Nhan, Thanh Xuân, Hà Nội', 'HOAN_THANH', 90000.00, 'Nấu ăn chay'),
(42, 2, 2, 2, '2024-02-22 12:00:00', '923 Phú Nhuận, Hải Châu, Đà Nẵng', 'DA_NHAN', 80000.00, 'Nấu cơm'),
(43, 3, 3, 3, '2024-02-23 13:00:00', '034 Sơn Trà, Thanh Khê, Đà Nẵng', 'DANG_LAM', 100000.00, 'Trông bé'),
(44, 4, 4, 1, '2024-02-24 08:00:00', '145 Hòa Khánh, Liên Chiểu, Đà Nẵng', 'CHO_XAC_NHAN', 60000.00, 'Dọn dẹp'),
(45, 5, 5, 6, '2024-02-25 10:00:00', '256 Hoàng Tháp Mười, Quận 1, TP.HCM', 'HOAN_THANH', 120000.00, 'Chăm sóc người già'),
(46, 6, 1, 5, '2024-02-26 15:00:00', '367 Hòa Hưng, Quận 3, TP.HCM', 'HOAN_THANH', 50000.00, 'Giặt ủi'),
(47, 7, 2, 4, '2024-02-27 09:00:00', '478 Tiểu La, Quận 5, TP.HCM', 'DA_NHAN', 250000.00, 'Vệ sinh'),
(48, 8, 3, 2, '2024-02-28 11:00:00', '589 Điện Biên Phủ, Quận 7, TP.HCM', 'DANG_LAM', 80000.00, 'Nấu ăn'),
(49, 9, 4, 7, '2024-02-29 12:30:00', '690 Rạch Bùng Binh, Quận 2, TP.HCM', 'CHO_XAC_NHAN', 70000.00, 'Làm vườn'),
(50, 10, 5, 1, '2024-03-01 08:00:00', '701 Võ Văn Kiệt, Bình Thạnh, TP.HCM', 'HOAN_THANH', 60000.00, 'Dọn nhanh');

-- Seed Data HOA_DON (30+ records)
INSERT INTO HOA_DON (id, cong_viec_id, so_tien, trang_thai_thanh_toan, phuong_thuc_thanh_toan) VALUES
(1, 1, 60000.00, 'DA_THANH_TOAN', 'MoMo'),
(2, 2, 100000.00, 'DA_THANH_TOAN', 'Chuyển khoản'),
(3, 3, 80000.00, 'DA_THANH_TOAN', 'Tiền mặt'),
(4, 7, 50000.00, 'DA_THANH_TOAN', 'MoMo'),
(5, 8, 80000.00, 'DA_THANH_TOAN', 'Chuyển khoản'),
(6, 11, 100000.00, 'DA_THANH_TOAN', 'Tiền mặt'),
(7, 12, 80000.00, 'DA_THANH_TOAN', 'MoMo'),
(8, 16, 80000.00, 'DA_THANH_TOAN', 'Chuyển khoản'),
(9, 17, 120000.00, 'DA_THANH_TOAN', 'Tiền mặt'),
(10, 21, 80000.00, 'DA_THANH_TOAN', 'MoMo'),
(11, 25, 100000.00, 'CHUA_THANH_TOAN', NULL),
(12, 26, 80000.00, 'DA_THANH_TOAN', 'Chuyển khoản'),
(13, 27, 120000.00, 'CHUA_THANH_TOAN', NULL),
(14, 30, 50000.00, 'DA_THANH_TOAN', 'Tiền mặt'),
(15, 31, 100000.00, 'CHUA_THANH_TOAN', NULL),
(16, 32, 80000.00, 'DA_THANH_TOAN', 'MoMo'),
(17, 35, 120000.00, 'CHUA_THANH_TOAN', NULL),
(18, 36, 80000.00, 'DA_THANH_TOAN', 'Chuyển khoản'),
(19, 40, 60000.00, 'DA_THANH_TOAN', 'Tiền mặt'),
(20, 41, 90000.00, 'CHUA_THANH_TOAN', NULL),
(21, 42, 80000.00, 'DA_THANH_TOAN', 'MoMo'),
(22, 45, 120000.00, 'DA_THANH_TOAN', 'Chuyển khoản'),
(23, 46, 50000.00, 'CHUA_THANH_TOAN', NULL),
(24, 50, 60000.00, 'DA_THANH_TOAN', 'Tiền mặt'),
(25, 11, 100000.00, 'DA_THANH_TOAN', 'MoMo'),
(26, 21, 80000.00, 'DA_THANH_TOAN', 'Chuyển khoản'),
(27, 26, 80000.00, 'DA_THANH_TOAN', 'Tiền mặt'),
(28, 31, 100000.00, 'DA_THANH_TOAN', 'MoMo'),
(29, 36, 80000.00, 'DA_THANH_TOAN', 'Tiền mặt'),
(30, 41, 90000.00, 'DA_THANH_TOAN', 'Chuyển khoản');

-- Seed Data DANH_GIA (20+ records)
INSERT INTO DANH_GIA (id, cong_viec_id, khach_hang_id, nguoi_giup_viec_id, so_sao, nhan_xet) VALUES
(1, 1, 2, 1, 5, 'Chị đến rất đúng giờ, dọn sạch sẽ và nhiệt tình!'),
(2, 2, 3, 2, 5, 'Bé rất vui với chị, chị lo liệu tốt lắm'),
(3, 3, 2, 3, 4, 'Cơm ngon, tuy nhiên hơi mặn một chút'),
(4, 7, 7, 2, 5, 'Đồ giặt ủi rất sạch và gọn'),
(5, 8, 8, 3, 4, 'Nấu ăn tốt, giao hàng đúng giờ'),
(6, 11, 11, 1, 5, 'Chị rất tình cảm với bé, bé lúc nào cũng cười'),
(7, 12, 12, 2, 5, 'Nấu ăn ngon, khối lượng đúng theo yêu cầu'),
(8, 16, 16, 1, 5, 'Dọn nhà rất sạch, kỹ từng chi tiết'),
(9, 17, 17, 2, 5, 'Chăm sóc bà rất tận tình và chu đáo'),
(10, 21, 21, 1, 5, 'Nấu ăn ngon, giá cả phải chăng'),
(11, 26, 6, 1, 5, 'Cơm chiều ngon, nhanh chóng'),
(12, 27, 7, 2, 5, 'Bà rất hài lòng với sự chăm sóc'),
(13, 30, 10, 5, 4, 'Giặt ủi kỹ, giao hàng đẹp'),
(14, 31, 11, 1, 5, 'Bé mua đồ chơi vui, chị rất tốt bụng'),
(15, 36, 16, 1, 5, 'Nhà sạch sẽ, mùi hương dễ chịu'),
(16, 40, 20, 5, 5, 'Cây cảnh được chăm sóc rất tốt'),
(17, 41, 21, 1, 5, 'Nấu ăn chay đúng theo tuy chỉ'),
(18, 42, 2, 2, 5, 'Nấu cơm ngon tuyệt vời'),
(19, 45, 5, 5, 5, 'Ông bà rất vui với sự chăm sóc tận tình'),
(20, 50, 10, 5, 5, 'Dọn nhà rất sạch, giá cả hợp lý');
