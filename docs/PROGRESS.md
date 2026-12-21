# Mèo Lổ — Tiến độ và bàn giao

**Phase 4 đang triển khai.** Đã có [bàn xem thử](http://localhost:3000/game/preview). Sảnh `/lobby` và phòng chờ `/room/[code]` đồng bộ qua Socket.IO. Xem [cách chạy và kiểm thử](../README.md).

## Đã hoàn thành

- [x] Combo 2 và 3 lá chức năng cùng loại trên bàn mẫu và online. Kiểm thử 16 loại, gồm Gỡ bom, Nope và Sao chép. Không trộn 3x với 5x hoặc dùng Mèo hoang thay lá chức năng. Đã kiểm tra combo Xin bài trên giao diện và combo Tấn công khi kết nối lại.

- [x] Mèo hoang trên bàn mẫu và online. Có thể chọn Mèo hoang trước hoặc sau Mèo Thường. Combo 3 chấp nhận hai Mèo hoang và một Mèo Thường. Server từ chối đánh lẻ, ghép toàn Mèo hoang hoặc trộn hai mẫu Mèo Thường trong combo 3. Đã kiểm thử combo 2, 3, 5 và kết nối lại.

- [x] Sao chép trên bàn mẫu và online. Server kiểm tra lá trên cùng trước khi bỏ lá Sao chép. Hỗ trợ chọn lại mục tiêu, phản đòn, biến thể 3x và 5x, kết nối lại và khóa sao chép chuỗi.

- [x] Bịt mắt trên bàn mẫu và online. Chọn đối thủ còn sống, chờ phản đòn 5 giây và đánh dấu trên avatar. Trong lượt bị khóa, server chỉ gửi số lá trên tay. Đã kiểm tra kết nối lại, hết giờ, Gỡ bom và lượt thứ hai của Tấn công. Nhiều lần Bịt mắt cùng một người trước lượt của họ cùng áp dụng cho lượt kế tiếp.

- [x] Rút từ đáy trên bàn mẫu và online. Sau phản đòn, server lấy đúng lá cuối và chỉ gửi nội dung cho người rút. Đã kiểm thử Nope, kết nối lại, hai lượt liên tiếp, đặt lại bom và bị loại. Khi nổ mà không có Gỡ bom, toàn bộ bài trên tay và lá bom vào chồng bỏ với cả hai cách rút.

- [x] Tấn công chỉ định dùng lớp phủ chọn đối thủ và cửa sổ Nope 5 giây. Server xác thực mục tiêu, đồng bộ người nhận và số lượt. Nếu mục tiêu rời trận trước khi chốt hiệu ứng, lá đã đánh nằm trong chồng bỏ và người đánh tiếp tục lượt như với Xin bài.

- [x] Tấn công trên bàn mẫu và online. Mỗi lượt online có 30 giây riêng. Đã kiểm thử phản đòn, kết nối lại, Tấn công liên tiếp, Bỏ lượt, Super Skip, Đảo chiều và bị loại trong lượt đầu.

- [x] Đồng hồ lượt trên avatar của người đang chơi. Đồng bộ số giây khi kết nối lại và tách thời gian chờ thao tác khỏi thời gian lượt. Bàn mẫu không giới hạn thời gian của người thử nên hiển thị vòng đầy.

- [x] Đảo chiều trên bàn mẫu và online. Mũi tên chỉ hướng hiện tại. Server chỉ đổi hướng sau khi chốt chuỗi Nope. Đã kiểm thử hai người, đảo hai lần, giữ hướng sau khi rút, đặt lại bom, bị loại, hết giờ và rời phòng. Tình huống Q1 dùng trạng thái hai lượt tạo sẵn.

- [x] Super Skip trên bàn mẫu và online. Server phân biệt hai loại Bỏ lượt theo lá thật trên tay. Đã kiểm thử khi còn một lượt, hai lượt và chuỗi Nope. Đã kiểm thử khi Sao chép Super Skip.

- [x] Bỏ lượt trên bàn mẫu và online. Skip có hiệu lực kết thúc một lượt mà không rút bài. Nếu bị Nope chặn, đồng hồ tiếp tục từ thời gian còn lại.

- [x] Bot kiểm thử cho bản dev và Playwright. Phòng có bot ẩn khỏi sảnh. Bot tự sẵn sàng, bốc bài, trả bài khi được xin và đặt lại bom sau khi gỡ. Bot không nhận quyền chủ phòng hay giữ phòng trống tồn tại.

- [x] Xáo bài trên bàn mẫu và online. Server xáo toàn bộ chồng rút khi lá có hiệu lực, giữ nguyên số lá và lượt. Người chơi thấy hiệu ứng mặt sau lá bài. Nếu bị Nope chặn, thứ tự chồng rút giữ nguyên.

- [x] Đổi thứ tự 3x và 5x trên bàn mẫu và online. Sau phản đòn, người đánh có thể giữ nguyên hoặc đổi chỗ các lá đã xem. Server chỉ áp dụng thứ tự sau khi xác nhận. Kết nối lại khi còn lượt sẽ hiện lại thứ tự gốc nếu chưa xác nhận. Hết giờ lượt, server rút theo thứ tự đã lưu.

- [x] Xem tương lai (Xem trước 3x và 5x) trên bàn mẫu và trong phòng online. Sau chuỗi Nope, chỉ người đánh được thấy các lá theo thứ tự rút. Kết nối lại khi còn lượt sẽ khôi phục cửa sổ đang mở. Đồng hồ lượt chạy trong lúc xem.

- [x] Xin bài trên bàn mẫu và trong phòng online. Đồng hồ lượt tạm dừng trong lúc chờ phản đòn và đưa bài. Mỗi Nope mở lại 5 giây phản đòn. Nếu Xin bài có hiệu lực, đối thủ có 15 giây chọn một lá. Hết giờ, server chọn ngẫu nhiên. Đã kiểm thử kết nối lại và quyền xem lá chuyển trong phòng ba người.

- [x] Combo 5 lá khác loại trên bàn mẫu và trong phòng online. Chỉ được lấy một lá có sẵn trong chồng bỏ trước combo, trừ Mèo nổ. Khi chồng bỏ trống hoặc chỉ có Mèo nổ, server không trừ bài.

- [x] Tay bài tự căn giữa, gom theo loại và điều chỉnh độ chồng theo chiều rộng. Bàn mẫu hỗ trợ rút đến 41 lá, chọn bằng chuột, cảm ứng hoặc bàn phím và chuyển động khi thêm hoặc bỏ lá.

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

Đã dựng giao diện theo [ảnh gameplay](references/gameplay.png). Phòng online dùng tay bài riêng từ server, có chia bài, lượt rút, xử lý Mèo nổ và combo 2 hoặc 3 lá Mèo Thường cùng mẫu. Sau khi chọn đối thủ, người chơi có 10 giây để chọn lá úp hoặc gọi tên loại bài. Hết giờ, bộ 2 tự lấy một lá ngẫu nhiên, bộ 3 không được nhận bài. Bàn mẫu có sẵn 3 Mèo Sushi. Các hiệu ứng lá chức năng khác, combo còn lại và chơi lại đang chờ triển khai.
