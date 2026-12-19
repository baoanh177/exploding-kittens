# Mèo Lổ — Tiến độ và bàn giao

**Đã triển khai Phase 3.5.** Sảnh `/lobby` và phòng chờ `/room/[code]` đồng bộ qua Socket.IO. Xem [cách chạy và kiểm thử](../README.md).

## Đã hoàn thành

- [x] Khởi tạo Next.js và chuẩn bị thư viện frontend.
- [x] Chuẩn bị [ảnh tham chiếu trang chủ](references/homepage.png) và 10 asset ban đầu.
- [x] Chốt [MVP](MVP.md) cho 2–10 người thật chơi online, gồm tính năng, kiến trúc và công cụ kiểm thử.
- [x] Chốt cả ba cấu hình bộ bài Classic, Extended và Custom cho MVP. Đã có bản dự thảo luật và danh mục thẻ. Đã chốt Attack không cộng dồn.
- [x] Chốt [Q8–Q11](GAME_RULES.md) về tạm dừng đồng hồ lượt, đặt lại thời gian phản đòn, loại người mất kết nối hết hạn và chuyển quyền chủ phòng.
- [x] Chốt [Q12–Q17](MVP.md) về CHƠI NGAY, mã phòng, điều kiện bắt đầu, quyền xem trận, chơi lại và tự xóa phòng trống.
- [x] Đồng bộ [thiết kế](DESIGN.md) với phòng riêng tối đa 10 người, quyền chủ phòng, chat, emoji reaction, reconnect 60 giây, spectate và chơi lại.
- [x] Bổ sung cấu trúc asset thẻ dự kiến trong [ASSETS.md](ASSETS.md).
- [x] Lập [kế hoạch](PLAN.md) theo giai đoạn, có checklist và tiêu chí nghiệm thu.

- [x] Dựng trang chủ, chọn biệt danh và 5 avatar, hướng dẫn, cài đặt giảm chuyển động, tạo phòng và vào phòng bằng mã hoặc liên kết.
- [x] Kiểm tra lint, build và 3 bài Playwright trên Chrome cho Phase 1.
- [x] Thêm sảnh và bộ lọc, phòng công khai và phòng riêng tư có mật khẩu. Cho phép thử mã phòng, link mời và đổi link.
- [x] Mô phỏng thành viên vào phòng, quyền chủ phòng, chat, emoji, cấu hình bộ bài, trạng thái sẵn sàng và chuyển cảnh bắt đầu trận.

- [x] Backend Node.js, Express và Socket.IO quản lý phòng trong RAM, kiểm tra quyền và đồng bộ trạng thái.
- [x] Thay phòng mẫu bằng phòng online, giới hạn 2–10 người, ẩn phòng riêng tư và kiểm tra mật khẩu hoặc link mời. Đồng bộ chủ phòng, kick, sẵn sàng, bộ bài, chat, emoji và bắt đầu trận.
- [x] Playwright trên Chrome với nhiều phiên độc lập và kiểm tra quyền trực tiếp qua Socket.IO.

- [x] Giữ chỗ và kết nối lại trong 60 giây, chuyển quyền sau khi hết hạn và xóa phòng trống theo Q17.
- [x] Kiểm tra F5 trong phòng riêng, mất mạng, hủy sẵn sàng, chuyển quyền, thu hồi phiên bị kick và các mốc thời gian.

- [x] Kiểm tra chuyển tab và mở lại sau khi đóng tab không tạo người chơi trùng. Kick tự đổi link mời của phòng.

- [x] Tạo thư mục `3x` và `5x` cho Xem trước và Đổi thứ tự trong cả hai bộ giao diện. Đã có ảnh Original cho cả hai biến thể.

- [x] Thay Trộm bài bằng Super Skip trong danh mục và giao diện Custom. Đã nhận hai ảnh Original.

- [x] Chốt Q2 cho Super Skip. Classic có 0 lá. Extended lần lượt có 1, 1, 2, 2, 2, 3, 3, 4, 4 lá cho 2–10 người.

- [x] Phase 3.5 hỗ trợ 10 chỗ, Classic và Extended theo số người, Custom tối đa 200 lá. Xem trước 5x và Đổi thứ tự 5x chỉ có từ 6 người và khác loại với 3x khi ghép combo.

## Chưa triển khai

- [ ] Game Engine TypeScript thuần, bàn chơi online, spectate và chơi lại.
- [ ] Unit test Game Engine bằng Vitest và E2E cho các lượt chơi bằng Playwright.

## Bàn giao

Xem [21 nhóm thẻ và số lượng từng loại cho Classic và Extended](CARDS.md) từ 2 đến 10 người cùng giới hạn Custom.

Đã chốt [thời gian và xử lý hết giờ](GAME_RULES.md) cho mỗi lượt (30 giây), phản đòn Nope (5 giây), Xin bài và đặt lại bom (15 giây mỗi thao tác). Thời hạn kết nối lại là 60 giây.

Đã chốt Q18, Q20 và Q21 trong [luật chơi](GAME_RULES.md). Mỗi ván chọn ngẫu nhiên người đi đầu. Nope không chặn được combo. Các lá đã đánh vẫn vào chồng bỏ khi bị chặn.

Q19 đã chốt phương án A. Xem trước và Đổi thứ tự vẫn dùng được khi chồng rút còn 1 hoặc 2 lá.

Combo 5 lá không được lấy Mèo nổ từ chồng bỏ. Khi rút trúng Mèo nổ, server tự dùng 1 Gỡ bom nếu có. Người chơi chỉ chọn vị trí đặt lại bom.

Đã dùng [5 avatar và mèo cầm cờ](ASSETS.md), Be Vietnam Pro và favicon đầu mèo. Tạm hoãn âm thanh.

Đã chốt [quy tắc 2.1–2.3](GAME_RULES.md#6-kết-thúc-ván-và-thông-tin-riêng). Chủ động rời trận bị loại ngay. Khi bị loại do hết hạn kết nối, bài trên tay được giữ nguyên và khóa đến ván mới, số Mèo nổ trong chồng rút không đổi.

Bước tiếp theo là [Phase 4](PLAN.md). Bắt đầu trận hiện chỉ đổi trạng thái phòng. Cần tích hợp Q10 và 2.1–2.3 với vòng lượt và kiểm tra người thắng.
