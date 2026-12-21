# Mèo Lổ

Game thẻ bài sinh tồn theo lượt trên web dành cho 2–10 người. Phase 3.5 hỗ trợ sảnh, phòng chờ online và kết nối lại trong 60 giây. Đã có bản xem thử giao diện bàn chơi.

## Tài liệu dự án

- [Phạm vi MVP](docs/MVP.md)
- [Tiến độ và bàn giao](docs/PROGRESS.md)
- [Kế hoạch và tiêu chí nghiệm thu](docs/PLAN.md)
- [Thiết kế](docs/DESIGN.md), [asset](docs/ASSETS.md) và [ảnh tham chiếu trang chủ](docs/references/homepage.png)
- [Luật chơi](docs/GAME_RULES.md) và [danh mục thẻ](docs/CARDS.md) cho Classic, Extended và Custom.

## Chạy dự án

Cài thư viện bằng `npm ci --legacy-peer-deps`. Chạy `npm run dev` để mở cả [giao diện](http://localhost:3000) và server phòng trên cổng 3001. Nếu đã chạy Next.js riêng, chỉ cần mở thêm `npm run server`. Với bản production, chạy `npm run build` rồi `npm start`.

Socket.IO kết nối qua WebSocket đến cùng máy với giao diện, mặc định cổng 3001. Nếu dùng địa chỉ khác, đặt `NEXT_PUBLIC_ROOM_SERVER` trước khi build, `ROOM_PORT` cho server và `CLIENT_ORIGIN` cho nguồn giao diện được phép. Khi triển khai qua HTTPS, dùng địa chỉ HTTPS hỗ trợ WebSocket.

### Thử trong một tab

Chạy `npm run dev`, vào [sảnh](http://localhost:3000/lobby), tạo phòng rồi bấm **Thêm bot** cạnh số người chơi. Mỗi lần bấm thêm một bot sẵn sàng. Chủ phòng có thể xóa từng bot trước khi bấm **Bắt đầu**. Phòng có bot ẩn khỏi sảnh, người thật vẫn có thể vào bằng mã hoặc liên kết. Khi xóa hết bot, phòng công khai xuất hiện trở lại.

Bot tự bốc bài, đặt lại Mèo nổ sau khi gỡ và đưa một lá ngẫu nhiên khi được Xin bài. Bot không chủ động đánh lá chức năng hoặc phản đòn. Khi chạy riêng server thử nghiệm, dùng `npm run server -- --test-bots`. Lệnh `npm start` và môi trường production tắt bot.

## Xem thử bàn chơi

Mở [bàn mẫu](http://localhost:3000/game/preview) khi cả Next.js và server phòng đang chạy. Chọn hai lá **Mèo Sushi**, bấm **COMBO 2**, chọn một đối thủ sáng viền vàng rồi chọn một lá úp trong 10 giây. Thử chọn Phúc để xem cách xếp 36 lá. Bàn mẫu có phiên riêng theo kết nối, đặt lại khi tải trang hoặc chọn **Cài đặt → Đặt lại bàn mẫu**.

Để thử **Xin bài**, bốc lá đầu tiên trên bàn mẫu, đánh lá đó rồi chọn đối thủ. Đợi 5 giây để bỏ qua phản đòn. Bàn mẫu sẽ chuyển sang vai đối thủ để bạn chọn một lá đưa đi, rồi trở về tay bạn. Trong phòng online, chỉ đối thủ được chọn mới có quyền đưa bài.

Để thử **Xem tương lai**, bốc lá thứ hai (Xem trước 3x) hoặc thứ ba (Xem trước 5x) trên bàn mẫu. Đánh lá đó và đợi 5 giây nếu không muốn phản đòn. Bấm **Tiếp tục** rồi bốc bài để kiểm tra lá số 1. Trong phòng online, đồng hồ lượt chạy tiếp khi kết quả hiện ra.

Để thử **Đổi thứ tự**, bốc lá thứ tư (3x) hoặc thứ năm (5x) trên bàn mẫu. Sau khi đánh và chờ phản đòn, chạm hai lá hoặc kéo một lá lên lá khác để đổi chỗ. **Đặt lại** khôi phục thứ tự ban đầu. Bấm **Xác nhận** để áp dụng rồi bốc lá số 1. Khi chỉ còn một lá, bấm **Tiếp tục**.

Để thử **Xáo bài**, chọn lá có sẵn trên tay khi mở bàn mẫu rồi bấm **Đánh bài**. Nếu không bị chặn sau 5 giây phản đòn, toàn bộ chồng rút sẽ được xáo kín. Bạn có thể đánh tiếp hoặc bốc bài. Đặt lại bàn mẫu để thử các lá khác theo thứ tự trên.

Để thử **Bỏ lượt**, bốc 6 lá từ bàn mẫu mới, chọn Bỏ lượt rồi bấm **Đánh bài**. Chờ hết 5 giây phản đòn. Bàn mẫu hiển thị lượt Minh rồi trả quyền điều khiển cho bạn, chồng rút vẫn còn 28 lá. Trong phòng online, người kế tiếp thực sự nhận lượt nếu bạn đã hết lượt phải chơi.

Để thử **Super Skip**, bốc 7 lá từ bàn mẫu mới rồi đánh Super Skip. Nếu không bị chặn, bạn kết thúc tất cả lượt còn lại và chồng rút vẫn còn 27 lá. Trong phòng online, chọn bộ Extended hoặc thêm Super Skip vào bộ Custom.

Để thử **Tấn công**, đánh lá đầu tiên trên bàn mẫu mới và chờ hết 5 giây phản đòn. Minh nhận hai lượt mô phỏng liên tiếp rồi bàn trả quyền điều khiển cho bạn. Chồng rút vẫn còn 34 lá. Trong phòng online, mỗi lượt có 30 giây riêng. Đánh Tấn công đáp lại sẽ chuyển đúng 2 lượt cho người kế tiếp.

Để thử **Tấn công chỉ định**, bốc 10 lá từ bàn mẫu mới, đánh lá này rồi chọn một đối thủ đang sáng. Chờ 5 giây để xem đối thủ chơi hai lượt mô phỏng. Chồng rút vẫn còn 24 lá. Trong phòng online, dùng bộ Extended hoặc Custom.

Để thử **Rút từ đáy**, bốc 11 lá từ bàn mẫu mới rồi đánh lá này. Sau 5 giây nếu không có Nope, bạn nhận Xem trước 3x và kết thúc một lượt. Chồng rút còn 22 lá, lá trên cùng vẫn là Gỡ bom. Trong phòng online, dùng bộ Extended hoặc Custom.

Để thử **Bịt mắt**, bốc 13 lá từ bàn mẫu mới, đánh Bịt mắt rồi chọn Minh. Khi thấy biểu tượng mắt bị che trên avatar Minh, bốc bài để thử vai Minh. Toàn bộ bài trên tay Minh sẽ úp xuống. Bốc thêm một lần để kết thúc lượt bị khóa. Trong phòng online, Bịt mắt có trong Extended và Custom.

Để thử **Sao chép**, bốc 14 lá từ bàn mẫu mới. Chọn Sao chép để xem hiệu ứng Đảo chiều của lá trên cùng. Để thử chọn mục tiêu mới, đánh Xin bài trước, hoàn tất việc đưa bài rồi đánh Sao chép.

Để thử **Mèo hoang**, bốc 15 lá từ bàn mẫu mới rồi chọn Mèo hoang và một Mèo Sushi để đánh combo 2. Thêm một Mèo Sushi để đánh combo 3. Nếu bốc 16 lá, bạn cũng có thể ghép hai Mèo hoang với một Mèo Sushi. Combo 5 cần năm loại khác nhau và ít nhất một Mèo Thường khi dùng Mèo hoang.

Để thử **combo lá chức năng**, bốc 9 lá từ bàn mẫu mới để có 2 lá Xin bài hoặc bốc 17 lá để có 3 lá Xin bài. Chọn cả bộ và bấm COMBO. Bộ 2 cho chọn một lá úp, bộ 3 cho gọi tên loại bài. Đối thủ không phải chọn lá để đưa như khi đánh riêng Xin bài.

Để thử **Đảo chiều**, bốc 8 lá từ bàn mẫu mới rồi đánh Đảo chiều. Đợi hết 5 giây phản đòn. Mũi tên đổi hướng, bàn mẫu hiển thị lượt Phúc rồi trả quyền điều khiển cho bạn. Chồng rút vẫn còn 26 lá. Trong phòng online, dùng bộ Extended hoặc Custom.

Để thử **COMBO 3**, chọn cả 3 Mèo Sushi rồi chọn Minh. Gọi **Gỡ bom** để nhận một lá hoặc **Bỏ lượt** để thử gọi sai. Nếu hết 10 giây hoặc gọi sai, bạn mất 3 lá và không nhận được bài.

Để thử **COMBO 5**, chọn Tấn công, một Mèo Sushi, Xáo bài, Gỡ bom và Vô hiệu hóa. Bấm **COMBO 5** rồi chọn một lá từ chồng bỏ. Lá Gỡ bom trong danh sách là bản đã có trước khi đánh combo.

## Thử phòng online

1. Mở hai cửa sổ trình duyệt, một cửa sổ ẩn danh để dùng hồ sơ riêng. Chọn biệt danh và avatar.
2. Chọn **CHƠI NGAY → Tạo phòng** ở cửa sổ đầu. Cửa sổ sau có thể tìm phòng công khai theo tên phòng hoặc chủ phòng. Phòng riêng tư ẩn khỏi sảnh và yêu cầu mật khẩu khi nhập mã.
3. Chủ phòng có thể sao chép link mời dùng nhiều lần để bỏ qua mật khẩu. **Đổi link** vô hiệu hóa link trước. Sức chứa và trạng thái trận vẫn được kiểm tra.
4. Thử chat, emoji và đổi bộ bài. Sau khi các thành viên đều sẵn sàng, chủ phòng bấm **Bắt đầu**. Server chia bài riêng, quản lý lượt rút, Xin bài, Xem tương lai, Đổi thứ tự, Xáo bài, Bỏ lượt, Super Skip, Đảo chiều, Tấn công, Tấn công chỉ định, Rút từ đáy, Bịt mắt, Sao chép, phản đòn Nope, combo 2 hoặc 3 lá cùng loại (Mèo Thường hoặc lá chức năng) và combo 5 lá khác loại. Để thử bộ 2 và 3 với hai người, dùng bộ Custom chứa 8 Mèo Sushi, 2 Gỡ bom và 1 Mèo nổ. Hiệu ứng các lá chức năng còn lại đang chờ triển khai.

## Thử kết nối lại

- Mỗi hồ sơ trình duyệt chỉ giữ một chỗ trong mỗi phòng. Mở lại phòng ở tab mới sẽ chuyển quyền điều khiển sang tab đó. Đóng tab rồi mở lại trong 60 giây cũng lấy lại chỗ cũ. Các tab cần dùng chung địa chỉ trang và cho phép `localStorage`. Hồ sơ khác hoặc cửa sổ ẩn danh được tính là guest khác.
- Khi chủ phòng kick một người, server đổi link mời ngay. Link cũ hết hiệu lực với tất cả người nhận. Người đã vào phòng vẫn ở lại. Chủ phòng có thể sao chép link mới.
- Tải lại cùng tab hoặc ngắt mạng rồi kết nối lại trước 60 giây. Trình duyệt giữ khóa phiên trong `sessionStorage` của tab. Khi bị chặn lưu trữ, chỉ có thể kết nối lại nếu tab chưa tải lại. Không dùng mã phòng hay link mời làm khóa phiên.
- Khi mất kết nối, người chơi giữ chỗ nhưng mất trạng thái sẵn sàng. Phòng không thể bắt đầu khi còn người mất kết nối. Server quyết định thời hạn từ lúc phát hiện ngắt kết nối. Tại mốc 60 giây, phiên hết hiệu lực.
- **Rời phòng** hoặc bị kick sẽ thu hồi phiên ngay. Nếu chủ phòng rời hoặc hết hạn, quyền chuyển cho người vào sớm nhất còn kết nối. Server xóa phòng sau 60 giây liên tục không ai kết nối.
- Phòng nằm trong RAM. Khởi động lại server sẽ xóa phòng và phiên.

## Kiểm thử

Chạy `npm test` để kiểm tra các mốc thời gian bằng Vitest. Bộ Playwright có một bài chờ 60 giây thực. Dùng `npm run lint` để kiểm tra mã và `npm run build` để tạo bản build. Sau khi build, chạy `npx playwright test`. Playwright tự chạy máy chủ trên cổng 3141 và 3001, cần để trống cả hai cổng. Cài Chromium bằng `npx playwright install chromium` hoặc đặt biến môi trường `PLAYWRIGHT_CHANNEL=chrome` để dùng Chrome đã cài.
