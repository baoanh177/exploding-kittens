# Mèo Lổ — Phạm vi MVP

Phạm vi đã xác nhận ngày 18/12/2026. Xem [tiến độ](PROGRESS.md) để biết phần đã triển khai.

## Trải nghiệm người chơi

Mèo Lổ là game thẻ bài sinh tồn theo lượt, chỉ chơi online với 2–10 người thật.

| Giai đoạn                | Tính năng đã chốt                                                                                                                                                                            |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Vào game (Q12)           | Guest chọn nickname và avatar. CHƠI NGAY mở sảnh toàn màn hình `/lobby`.                                                                                                                     |
| Tạo hoặc vào phòng (Q13) | Chỉ phòng công khai hiện ở sảnh. Phòng riêng tư bắt buộc đặt mật khẩu, vào bằng mã 6 ký tự hoặc liên kết. Phòng đầy hoặc đang chơi không nhận người chơi mới.                                   |
| Mật khẩu và link         | Vào phòng riêng tư bằng mã cần nhập mật khẩu. Link mời hợp lệ bỏ qua bước này. Chỉ chủ phòng được tạo lại link. Link dùng nhiều lần. Đổi link hoặc kick người chơi sẽ vô hiệu hóa link cũ cho mọi người. |
| Bộ bài                   | MVP hỗ trợ cả **Classic** (cơ bản), **Extended** (thêm thẻ mở rộng) và **Custom** (chủ phòng chỉnh số lượng từng loại thẻ). Server kiểm tra bộ bài theo số người trước khi chia.             |
| Phòng chờ (Q14)          | Chủ phòng có quyền kick người chơi và bắt đầu trận. Cần 2–10 người và mọi thành viên ngoài chủ phòng đều sẵn sàng.                                                                            |
| Kết nối ở phòng chờ | Các tab dùng chung hồ sơ trình duyệt chỉ chiếm một chỗ mỗi phòng. Tab mới tiếp quản chỗ cũ. F5 hoặc mất mạng sẽ tự thử kết nối lại. Giữ chỗ trong 60 giây, hiển thị đếm ngược, hủy sẵn sàng và chặn bắt đầu khi còn người mất kết nối. Rời phòng hoặc bị kick sẽ thu hồi phiên ngay. |
| Giao tiếp                | Chat và gửi emoji reaction.                                                                                                                                                                  |
| Thời gian                | Mỗi lượt 30 giây, phản đòn Nope 5 giây, Xin bài và đặt lại bom 15 giây mỗi thao tác. Xem [cách xử lý hết giờ](GAME_RULES.md).                                                                |
| Mất kết nối              | Trận tiếp tục và vẫn xử lý hết giờ. Người chơi có 60 giây để kết nối lại vào đúng phiên trước khi bị loại khỏi ván.                                                                          |
| Rời trận và bị loại | Chủ động rời trận bị loại ngay. Khi bị loại do hết hạn kết nối, bài trên tay bị khóa đến ván mới và số Mèo nổ trong chồng rút giữ nguyên. Xem [mục 6](GAME_RULES.md#6-kết-thúc-ván-và-thông-tin-riêng). |
| Chuyển quyền             | Khi chủ phòng thoát hoặc hết 60 giây chưa kết nối lại, người vào phòng sớm nhất trong số những người còn kết nối nhận quyền chủ phòng.                                                       |
| Xem trận (Q15)           | Người bị loại chỉ được xem thông tin công khai, không thấy bài trên tay đối thủ.                                                                                                             |
| Chơi lại (Q16)           | Trở về phòng chờ, giữ người chơi và cấu hình phòng, đặt lại trạng thái sẵn sàng. Ván mới áp dụng Q14.                                                                                        |
| Phòng trống (Q17)        | Server tự xóa phòng sau 60 giây liên tục không ai kết nối. Nếu có người kết nối trước hạn, hủy lần đếm đó.                                                                                   |
| Hình ảnh và âm thanh     | Giữ thiết kế, asset hiện có và animation. Tạm hoãn triển khai âm thanh.                                                                                                                      |

## Kiến trúc đã chốt

- Frontend giữ Next.js App Router, TypeScript, Tailwind CSS, Motion, Zustand, Lucide React và Howler.js.
- Game Engine dùng TypeScript thuần, độc lập với UI và tầng mạng.
- Backend dùng Node.js, Express và Socket.IO. Server xác thực hành động, điều phối Game Engine và quyết định trạng thái phòng, trận đấu (server-authoritative).
- Trạng thái phòng lưu trong RAM của server. MVP chưa dùng database hoặc Redis.
- Dùng Vitest cho unit test và Playwright cho E2E nhiều phiên trình duyệt.

## Luật đã chốt

Attack không cộng dồn. [Luật chơi](GAME_RULES.md) ghi Q1–Q7 ở mục 5 và Q8–Q11 ở mục 2. Đồng hồ lượt tạm dừng khi chờ Nope, chọn lá Xin bài hoặc đặt lại bom. Mỗi Nope hợp lệ mở lại đủ 5 giây phản đòn.

Xem [21 nhóm thẻ và phân bổ Classic, Extended cho 2–10 người](CARDS.md) cùng [giới hạn Custom](GAME_RULES.md). Chủ phòng có thể khôi phục bộ Classic hoặc Extended. [Phase 3.5](CARDS.md#4-phân-bổ-cho-610-người) bổ sung Xem trước 5x và Đổi thứ tự 5x.

Mỗi ván chọn ngẫu nhiên người đi đầu (Q18). Khi chồng rút còn 1 hoặc 2 lá, Xem trước và Đổi thứ tự vẫn áp dụng cho số lá còn lại (Q19). Nope không chặn được combo (Q20). Các lá đã đánh, kể cả lá bị chặn và Nope, đều vào chồng bỏ (Q21).

Combo 5 lá không thể lấy Mèo nổ từ chồng bỏ (Q22). Khi rút trúng Mèo nổ, server tự dùng 1 Gỡ bom nếu có. Người chơi chỉ chọn vị trí đặt lại bom (Q23).

## Ngoài phạm vi MVP

- Bot, đối thủ AI, chế độ offline và các bản mở rộng ngoài ba cấu hình đã chốt. Bản dev có [bot kiểm thử trong một tab](../README.md#thử-trong-một-tab) dành riêng cho việc thử tính năng.
- Matchmaking và xác thực tài khoản (authentication).
- Leaderboard, shop và monetization.
- Thu thập cá và tích điểm. Họa tiết cá vẫn dùng để trang trí.
