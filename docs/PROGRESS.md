# Mèo Quậy — Tiến độ và bàn giao dự án

## Tiến độ ngày 18/12/2026

Bước tiếp theo là chốt phạm vi MVP và lập kế hoạch cập nhật tài liệu.

- [x] Khởi tạo project Next.js.
- [x] Chuẩn bị tech stack frontend.
- [x] Xây dựng [DESIGN.md](DESIGN.md) ban đầu.
- [x] Chuẩn bị [ảnh tham chiếu trang chủ](references/homepage.png).
- [x] Chuẩn bị 10 asset ban đầu trong `public/assets/`.
- [x] Rà soát cấu trúc project.
- [x] Xác định định hướng gameplay mới.
- [x] Phân tích mâu thuẫn trong tài liệu.
- [ ] Chốt phạm vi MVP.
- [ ] Cập nhật DESIGN.md.
- [ ] Xây dựng [PLAN.md](PLAN.md) theo từng phase, mỗi phase có checklist và tiêu chí nghiệm thu.
- [ ] Bổ sung cấu trúc thư mục asset thẻ bài vào [ASSETS.md](ASSETS.md), giữ nguyên thông tin hiện có.
- [ ] Xây dựng GAME_RULES.md.
- [ ] Xây dựng CARDS.md.
- [ ] Triển khai giao diện.
- [ ] Triển khai Game Engine.
- [ ] Triển khai multiplayer.

## Quyết định đã thống nhất

- Giữ thương hiệu Mèo Quậy và thiết kế riêng. Tham chiếu trải nghiệm Mèo Nổ bản cơ bản.
- Game thẻ bài sinh tồn multiplayer theo lượt dành cho 2–5 người.
- Giữ nguyên tech stack, art direction, design system, thiết kế trang chủ và toàn bộ asset hiện có.
- Loại bỏ cơ chế thu thập cá và tích điểm khỏi MVP. Giữ họa tiết cá trang trí.
- Chưa triển khai expansion trong MVP. Giữ kiến trúc đơn giản và có thể mở rộng sau này.
- Tách UI, Game Engine và Network Layer. Game Engine dùng TypeScript thuần, độc lập với React, DOM, Zustand và Socket.IO.
- Multiplayer dùng kiến trúc server-authoritative. Server xác thực hành động và quản lý trạng thái trận đấu.
- Lập kế hoạch và viết unit test cho Game Engine.
- Không tự sáng tạo gameplay hoặc danh sách thẻ bài.

## Vấn đề hiện tại

- DESIGN.md §7.2 cho phép 2–6 người và §7.4 mô tả 6 vị trí trong phòng chờ. Cần chỉnh cả hai theo giới hạn 2–5 người.
- DESIGN.md §2, §14 và §15 tập trung vào mock gameplay, chưa có lộ trình triển khai multiplayer thực tế. Mục §12 chưa tách Game Engine và Network Layer.
- PLAN.md đang trống. GAME_RULES.md và CARDS.md chưa tồn tại.
- Trang chủ trong `src/app/page.tsx` vẫn là mẫu Next.js. Dùng ảnh tham chiếu và DESIGN.md §7.1 làm chuẩn khi triển khai.
- Chưa có backend, multiplayer hoặc hệ thống unit test.

## Quyết định còn chờ xác nhận (Pending)

Tất cả các mục dưới đây đều đang chờ xác nhận, kể cả những mục đã có đề xuất.

| Nội dung | Đề xuất chưa xác nhận |
|---|---|
| Bot | Ngoài MVP |
| Chơi ngay | Mở lựa chọn phòng |
| Phòng chơi | Phòng riêng bằng mã |
| Tài khoản | Guest |
| Chat và reaction | Sau MVP |
| Thời gian mỗi lượt | Pending |
| Backend | Node.js + Socket.IO |
| Database | In-memory cho MVP |
| Reconnect | Có hỗ trợ |
| Luật chơi chi tiết | Pending |
| Danh sách thẻ bài | Pending |

## Hướng dẫn tiếp tục trên máy khác

> Đọc toàn bộ tài liệu trong docs/, đặc biệt là PROGRESS.md và DESIGN.md. Kiểm tra cấu trúc project hiện tại. Tiếp tục từ bước chốt phạm vi MVP và lập kế hoạch cập nhật tài liệu. Chưa triển khai source code, chưa cài dependency, chưa tự định nghĩa luật chơi hoặc danh sách thẻ bài. Tôn trọng các quyết định đã thống nhất và giữ trạng thái Pending cho nội dung chưa xác nhận.
