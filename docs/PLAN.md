# Mèo Lổ — Kế hoạch MVP

Các giai đoạn dưới đây là kế hoạch triển khai theo [phạm vi đã chốt](MVP.md). Theo dõi công việc thực tế tại [PROGRESS.md](PROGRESS.md).

## 1. Trang chủ và guest

- [x] Đối chiếu [asset hiện có và còn thiếu](ASSETS.md) với ảnh tham chiếu và thiết kế.
- [x] Kiểm tra 5 avatar guest và minh họa mèo cầm cờ. Tạm hoãn phần âm thanh.
- [x] Cấu hình font tiếng Việt và favicon Mèo Lổ.
- [x] Dựng design system và trang chủ theo [DESIGN.md](DESIGN.md) và [ảnh tham chiếu](references/homepage.png).
- [x] Dựng modal Cách chơi và Cài đặt. Kiểm tra chuyển động, giảm chuyển động và bố cục desktop, mobile.
- [x] Cho guest chọn nickname và avatar. Dựng giao diện tạo phòng riêng, nhập mã và mở liên kết mời.
- [x] Dựng biểu mẫu Tạo phòng và Vào phòng. Phase 1.5 cập nhật Q12–Q13 với sảnh và hai loại phòng.

**Nghiệm thu** — Trang chủ giữ đúng nhận diện trên desktop và mobile. Guest có thể chọn thông tin hiển thị và mở giao diện tạo hoặc vào phòng mà không cần đăng nhập.

## 1.5. Sảnh và phòng chờ mẫu

- [x] Mở sảnh từ CHƠI NGAY, tìm kiếm, lọc và hiển thị trạng thái phòng trên desktop và mobile.
- [x] Thử tạo và vào hai loại phòng bằng dữ liệu trong một tab. Phân biệt mã phòng với link mời có khóa riêng.
- [x] Mô phỏng thành viên vào lần lượt, gửi emoji và sẵn sàng. Hỗ trợ chat, mời thành viên ra, đổi link, chuyển bộ bài và chỉnh Custom.
- [x] Kiểm tra điều kiện BẮT ĐẦU và hiển thị chuyển cảnh mẫu. Tạm hoãn âm thanh.

## 2. Phòng online và giao tiếp

- [x] Thay dữ liệu mẫu bằng danh sách phòng từ server. Xác thực mật khẩu, quyền đổi link và khóa mời trên server. Không gửi mật khẩu hay khóa mời trong kết quả tìm kiếm.
- [x] Kết nối frontend với Node.js, Express và Socket.IO. Server lưu phòng trong RAM và kiểm tra quyền thao tác.
- [x] Q14. Đồng bộ danh sách người chơi, trạng thái sẵn sàng, chủ phòng và thao tác kick. Server chỉ cho chủ phòng bắt đầu khi có 2–10 người, mọi thành viên khác đều sẵn sàng và bộ bài hợp lệ.
- [x] Đồng bộ lựa chọn Classic, Extended hoặc Custom trong phòng chờ. Cho chủ phòng chỉnh số lượng từng loại thẻ khi chọn Custom.
- [x] Hỗ trợ chat và emoji reaction theo phòng. Kiểm tra nhiều phiên bằng Playwright.

**Nghiệm thu** — Các guest vào cùng phòng bằng mã hoặc liên kết và thấy cùng trạng thái. Phòng có 5 chỗ đã đầy từ chối người thứ 6. Server từ chối lệnh kick và bắt đầu từ người không có quyền. Tin nhắn và reaction không xuất hiện ở phòng khác.

## 3. Kết nối lại và chuyển quyền

- [x] Hỗ trợ reconnect trong 60 giây và đồng bộ lại trạng thái từ server.
- [x] Q17. Kiểm tra phòng trống liên tục 60 giây bị xóa. Nếu một người kết nối ở giây 59, phòng vẫn tồn tại khi đến hạn cũ. Khi phòng trống lần nữa, đếm lại từ đầu.
- [x] Giữ chỗ, hủy sẵn sàng, chặn bắt đầu khi có người mất kết nối và thu hồi phiên khi kick.
- [x] Áp dụng [Q11](GAME_RULES.md). Khi chủ phòng thoát hoặc hết hạn kết nối lại, chuyển quyền cho người vào phòng sớm nhất còn kết nối.

**Nghiệm thu** — Playwright kiểm tra guest kết nối lại trong hạn vẫn giữ đúng vị trí, không tạo bản sao. Khi chủ phòng thoát và còn người trong phòng, các phiên thống nhất về chủ mới. Kiểm tra trước, tại và sau mốc 60 giây theo hành vi đã xác nhận.

## 3.5. Mở rộng lên 2–10 người

- [x] Lập [bảng phân bổ cho 6–10 người](CARDS.md#4-phân-bổ-cho-610-người), giữ nguyên các bộ 2–5 người.
- [x] Duyệt phân bổ Classic, Extended có Xem trước 5x và Đổi thứ tự 5x, cách tính biến thể khi ghép combo và giới hạn Custom 200 lá trước khi viết code.
- [x] Đồng bộ giới hạn tạo phòng, bộ lọc sảnh, phòng chờ, hướng dẫn và kiểm tra phía server. Cho phép trùng avatar.
- [x] Bố trí 10 chỗ trên desktop và mobile.
- [x] Tách lựa chọn 3x và 5x trong Custom. Kiểm tra số lượng từng biến thể khi khôi phục bộ bài.
- [x] Chọn cấu hình theo số người hiện có. Kiểm tra lại Custom sau mỗi thay đổi thành viên.
- [x] Kiểm tra số lá và chồng rút cho 2–10 người bằng Vitest. Dùng Playwright kiểm tra phòng đầy, giữ chỗ 60 giây, chuyển chủ và bắt đầu với 10 người.

**Nghiệm thu** — Phòng 10 chỗ nhận đủ 10 người và từ chối người thứ 11. Người kết nối lại trong hạn giữ đúng chỗ. Phòng 10 chỗ có 5 người dùng bộ 5 người. Các cấu hình 2–5 người cho kết quả như trước.

## 4. Game Engine và bàn chơi online

- [x] Công cụ kiểm thử trong một tab cho bản dev. Chủ phòng thêm hoặc xóa bot trước trận. Tắt bot trong production.

- [x] Dựng [giao diện bàn chơi](references/gameplay.png) trước Game Engine. Hỗ trợ tối đa 9 đối thủ, chọn và kéo thả lá, chồng rút, chồng bỏ, chat và xem thử trên điện thoại.
- [x] Chia bài riêng trên server và đồng bộ combo 2 lá Mèo Thường cùng loại. Kiểm tra mã lựa chọn ẩn danh, giới hạn 10 giây và reconnect.
- [x] Combo 3 Mèo Thường cùng loại cho phép chọn đối thủ và gọi tên loại bài. Kiểm tra cả gọi đúng, gọi sai và hết 10 giây.
- [x] Combo 5 lá khác loại lấy đúng một lá đã có sẵn trong chồng bỏ. Server kiểm tra từng lá, loại Mèo nổ và 5 lá vừa đánh.
- [x] Xin bài cho phép chọn đối thủ còn bài, phản đòn bằng Nope và để đối thủ tự chọn một lá đưa đi. Server xử lý hết giờ và giữ kín lá chuyển giữa hai bên.
- [x] Xem tương lai 3x và 5x cho người đánh xem riêng các lá trên cùng theo thứ tự rút. Áp dụng Q19 khi chồng rút còn ít bài.
- [x] Đổi thứ tự 3x và 5x theo Q19. Chỉ cho người đánh đổi chỗ các lá đã xem và xác nhận thứ tự rút.
- [x] Xáo bài trộn kín toàn bộ chồng rút trên server sau chuỗi Nope. Giữ lượt và số giây còn lại.
- [x] Bỏ lượt kết thúc đúng một lượt sau phản đòn, không rút bài. Kiểm thử riêng trạng thái hai lượt liên tiếp.
- [x] Super Skip kết thúc mọi lượt còn lại khi có hiệu lực. Nếu bị chặn, giữ nguyên số lượt và thời gian còn lại.
- [x] Đảo chiều đổi hướng và kết thúc một lượt mà không rút. Đồng bộ chiều chơi, giữ hướng khi có người bị loại hoặc rời phòng.
- [x] Tấn công kết thúc lượt không rút. Sau phản đòn, người kế tiếp nhận đúng 2 lượt riêng biệt, không cộng dồn.
- [x] Tấn công chỉ định cho chọn đối thủ còn sống, kể cả người hết bài. Sau 2 lượt, tiếp tục từ vị trí người được chọn theo chiều hiện tại.
- [x] Rút từ đáy thay lần rút cuối lượt, hỗ trợ Nope, gỡ bom và giữ lượt thứ hai khi đang chịu Tấn công.
- [x] Bịt mắt khóa đánh bài và Nope đúng lượt kế tiếp của mục tiêu. Server ẩn bài trong lượt đó, vẫn cho bốc bài và đặt lại bom.
- [x] Sao chép chỉ dùng hiệu ứng hợp lệ của lá trên cùng chồng bỏ. Cho chọn mục tiêu mới và giữ nguyên cửa sổ phản đòn.
- [x] Mèo hoang thay Mèo Thường trong combo 2 và 3 khi có ít nhất một Mèo Thường thật. Combo 5 giữ điều kiện năm loại khác nhau.
- [x] Combo 2 và 3 lá chức năng cùng loại dùng luồng lấy bài, không kích hoạt hiệu ứng riêng và không mở cửa sổ Nope.

- [ ] Cho từng người chọn bộ giao diện trong Cài đặt. Dùng ảnh nguyên lá, hỗ trợ nhiều ảnh cùng loại theo [quy ước asset](ASSETS.md#asset-thẻ-bài). Không tự dùng ảnh của bộ khác.

- [x] Chốt [quy tắc 2.1–2.3](GAME_RULES.md#6-kết-thúc-ván-và-thông-tin-riêng) về rời trận và hết hạn kết nối lại.
- [ ] Tích hợp Q10 và 2.1–2.3 với vòng lượt. Loại ngay khi chủ động rời trận. Khi mất kết nối, trận vẫn tiếp tục. Nếu người chơi vẫn còn trong ván khi hết hạn 60 giây, loại đúng một lần, khóa bài trên tay và giữ nguyên số Mèo nổ trong chồng rút. Kiểm tra người thắng sau mỗi lần loại.

- [x] Chốt Q2 và kiểm tra [số lá Super Skip](CARDS.md) trong Classic và Extended cho 2–5 người bằng Vitest.
- [x] Chốt Q18, Q20 và Q21 trong [luật chơi](GAME_RULES.md).
- [x] Chốt Q19. Xem trước và Đổi thứ tự vẫn dùng được khi chồng rút còn 1 hoặc 2 lá.
- [x] Chốt Q22–Q23. Combo 5 lá không lấy được Mèo nổ. Server tự dùng 1 Gỡ bom khi rút trúng Mèo nổ nếu có.
- [ ] Kiểm tra bộ bài trên server trước khi chia. Dùng Vitest kiểm tra quy mô từng bộ cho 2–10 người, giới hạn Custom và việc khôi phục Classic hoặc Extended.
- [ ] Viết Game Engine bằng TypeScript thuần, kiểm thử các tình huống Q1–Q7 và unit test bằng Vitest cho hành động hợp lệ, không hợp lệ và chuyển trạng thái.
- [ ] Q15. Tích hợp bàn chơi, bắt đầu trận, reconnect và spectate. Kiểm tra dữ liệu server gửi cho người bị loại chỉ gồm thông tin công khai, kể cả khi kết nối lại.
- [ ] Đồng bộ đồng hồ với server. Dùng Vitest kiểm tra [Q8–Q9](GAME_RULES.md) khi tạm dừng và tiếp tục lượt 30 giây, đặt lại 5 giây sau mỗi Nope và hết 15 giây chọn lá hoặc đặt bom. Kiểm tra hành động đã hoàn tất không bị thực hiện lần nữa khi hết giờ.

**Nghiệm thu** — Vitest chạy độc lập với UI và Socket.IO. Kiểm tra trận online với 2, 5 và 10 người. Server xử lý mỗi lần hết giờ đúng một lần, từ chối lệnh trái luật, đồng bộ đúng trạng thái khi kết nối lại và không cho người đã bị loại đánh bài.

## 5. Kết quả, chơi lại và kiểm thử toàn luồng

- [ ] Q16. Hiển thị kết quả. Kiểm tra CHƠI LẠI đưa người chơi về phòng chờ, giữ thành viên và cấu hình, đặt lại trạng thái sẵn sàng và áp dụng lại Q14.
- [ ] Hoàn thiện animation và chế độ giảm chuyển động. Hiệu ứng và nút âm thanh tạm hoãn đến khi tiếp tục phần âm thanh.
- [ ] Chạy Playwright từ lúc vào phòng đến khi chơi lại, gồm cả trường hợp bị loại và tiếp tục xem.
- [ ] Kiểm tra cả Classic, Extended và Custom bằng Playwright. Các phiên phải thấy cùng cấu hình và server phải từ chối bắt đầu với bộ bài không hợp lệ.
- [ ] Kiểm tra desktop, mobile, thao tác chạm, lint, build và các bộ kiểm thử.

**Nghiệm thu** — Các phiên thấy kết quả nhất quán và vào được trận mới. Hiệu ứng tôn trọng thiết lập người dùng. Lint, build, Vitest và Playwright đều đạt.
