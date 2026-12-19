# Mèo Lổ

Game thẻ bài sinh tồn theo lượt trên web dành cho 2–10 người. Phase 3.5 hỗ trợ sảnh, phòng chờ online và kết nối lại trong 60 giây. Bàn chơi và xử lý lượt thuộc giai đoạn sau.

## Tài liệu dự án

- [Phạm vi MVP](docs/MVP.md)
- [Tiến độ và bàn giao](docs/PROGRESS.md)
- [Kế hoạch và tiêu chí nghiệm thu](docs/PLAN.md)
- [Thiết kế](docs/DESIGN.md), [asset](docs/ASSETS.md) và [ảnh tham chiếu trang chủ](docs/references/homepage.png)
- [Luật chơi](docs/GAME_RULES.md) và [danh mục thẻ](docs/CARDS.md) cho Classic, Extended và Custom.

## Chạy dự án

Cài thư viện bằng `npm ci --legacy-peer-deps`. Chạy `npm run dev` để mở cả [giao diện](http://localhost:3000) và server phòng trên cổng 3001. Nếu đã chạy Next.js riêng, chỉ cần mở thêm `npm run server`. Với bản production, chạy `npm run build` rồi `npm start`.

Socket.IO kết nối qua WebSocket đến cùng máy với giao diện, mặc định cổng 3001. Nếu dùng địa chỉ khác, đặt `NEXT_PUBLIC_ROOM_SERVER` trước khi build, `ROOM_PORT` cho server và `CLIENT_ORIGIN` cho nguồn giao diện được phép. Khi triển khai qua HTTPS, dùng địa chỉ HTTPS hỗ trợ WebSocket.

## Thử phòng online

1. Mở hai cửa sổ trình duyệt, một cửa sổ ẩn danh để dùng hồ sơ riêng. Chọn biệt danh và avatar.
2. Chọn **CHƠI NGAY → Tạo phòng** ở cửa sổ đầu. Cửa sổ sau có thể tìm phòng công khai theo tên phòng hoặc chủ phòng. Phòng riêng tư ẩn khỏi sảnh và yêu cầu mật khẩu khi nhập mã.
3. Chủ phòng có thể sao chép link mời dùng nhiều lần để bỏ qua mật khẩu. **Đổi link** vô hiệu hóa link trước. Sức chứa và trạng thái trận vẫn được kiểm tra.
4. Thử chat, emoji và đổi bộ bài. Sau khi các thành viên đều sẵn sàng, chủ phòng bấm **Bắt đầu** để chuyển sang trạng thái đang chơi. Chưa có bàn chơi.

## Thử kết nối lại

- Mỗi hồ sơ trình duyệt chỉ giữ một chỗ trong mỗi phòng. Mở lại phòng ở tab mới sẽ chuyển quyền điều khiển sang tab đó. Đóng tab rồi mở lại trong 60 giây cũng lấy lại chỗ cũ. Các tab cần dùng chung địa chỉ trang và cho phép `localStorage`. Hồ sơ khác hoặc cửa sổ ẩn danh được tính là guest khác.
- Khi chủ phòng kick một người, server đổi link mời ngay. Link cũ hết hiệu lực với tất cả người nhận. Người đã vào phòng vẫn ở lại. Chủ phòng có thể sao chép link mới.
- Tải lại cùng tab hoặc ngắt mạng rồi kết nối lại trước 60 giây. Trình duyệt giữ khóa phiên trong `sessionStorage` của tab. Khi bị chặn lưu trữ, chỉ có thể kết nối lại nếu tab chưa tải lại. Không dùng mã phòng hay link mời làm khóa phiên.
- Khi mất kết nối, người chơi giữ chỗ nhưng mất trạng thái sẵn sàng. Phòng không thể bắt đầu khi còn người mất kết nối. Server quyết định thời hạn từ lúc phát hiện ngắt kết nối. Tại mốc 60 giây, phiên hết hiệu lực.
- **Rời phòng** hoặc bị kick sẽ thu hồi phiên ngay. Nếu chủ phòng rời hoặc hết hạn, quyền chuyển cho người vào sớm nhất còn kết nối. Server xóa phòng sau 60 giây liên tục không ai kết nối.
- Phòng nằm trong RAM. Khởi động lại server sẽ xóa phòng và phiên.

## Kiểm thử

Chạy `npm test` để kiểm tra các mốc thời gian bằng Vitest. Bộ Playwright có một bài chờ 60 giây thực. Dùng `npm run lint` để kiểm tra mã và `npm run build` để tạo bản build. Sau khi build, chạy `npx playwright test`. Playwright tự chạy máy chủ trên cổng 3141 và 3001, cần để trống cả hai cổng. Cài Chromium bằng `npx playwright install chromium` hoặc đặt biến môi trường `PLAYWRIGHT_CHANNEL=chrome` để dùng Chrome đã cài.
