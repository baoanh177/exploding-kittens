# Mèo Lổ — Luật chơi

**Phạm vi** · 2–10 người chơi thật, không có bot. Xem [danh mục thẻ](CARDS.md) để tra ID, số lượng và nội dung hiển thị.

Đã chốt **Attack không cộng dồn** và các quyết định Q1–Q23. Xem Q12–Q17 về phòng chơi trong [MVP](MVP.md).

## 1. Chuẩn bị ván

Theo Q14, chỉ chủ phòng được bắt đầu ván. Server kiểm tra có 2–10 người và mọi thành viên ngoài chủ phòng đều sẵn sàng. Điều kiện này áp dụng cả khi chơi lại.

Xem [số lượng từng loại thẻ](CARDS.md) của Classic và Extended cho 2–10 người cùng giới hạn Custom.

1. Chọn Classic (cơ bản), Extended (có thêm thẻ mở rộng) hoặc Custom (chủ phòng chỉnh số lượng). Server kiểm tra bộ bài theo số người có mặt trước khi chia.
2. Theo cách chia trong tài liệu tham chiếu, tách toàn bộ Mèo nổ và Gỡ bom. Xáo phần còn lại, chia kín mỗi người 4 lá rồi phát thêm 1 Gỡ bom.
3. Thêm số lá Mèo nổ bằng số người chơi trừ 1. Đưa các lá Gỡ bom còn dư của cấu hình đã chọn vào chồng rút. Riêng Classic 2 người dùng tổng cộng 4 Gỡ bom, gồm 2 lá đã chia và 2 lá trong chồng rút.
4. Xáo kín chồng rút, để chồng bỏ trống. Chọn ngẫu nhiên người đi đầu mỗi ván (Q18). Chiều ban đầu là chiều kim đồng hồ.

### Quy mô theo số người

Tổng số lá đã chốt bao gồm cả 5 lá mỗi người nhận đầu ván. Hai cột chồng rút tính sau khi chia và xáo lại các lá còn dùng.

| Người chơi | Mèo nổ | Gỡ bom Classic | Tổng Classic | Chồng rút Classic | Tổng Extended | Chồng rút Extended |
| ---------: | -----: | -------------: | -----------: | ----------------: | ------------: | -----------------: |
|          2 |      1 |              4 |           51 |                41 |            36 |                 26 |
|          3 |      2 |              6 |           54 |                39 |            51 |                 36 |
|          4 |      3 |              6 |           55 |                35 |            67 |                 47 |
|          5 |      4 |              6 |           56 |                31 |            81 |                 56 |

|          6 |      5 |              7 |           69 |                39 |           101 |                 71 |
|          7 |      6 |              8 |           78 |                43 |           116 |                 81 |
|          8 |      7 |              9 |           90 |                50 |           133 |                 93 |
|          9 |      8 |             10 |           99 |                54 |           147 |                102 |
|         10 |      9 |             11 |          112 |                62 |           164 |                114 |

### Giới hạn Custom đã chốt

Với N người chơi, chủ phòng có thể khôi phục cấu hình Classic hoặc Extended tương ứng với số người hiện tại. Server kiểm tra trước khi bắt đầu ván.

- Mèo nổ cố định ở N − 1 lá.
- Gỡ bom có ít nhất N lá.
- Mỗi loại còn lại có từ 0 đến 10 lá, tính riêng từng mẫu mèo thường.
- Hai biến thể 5x chỉ dùng từ 6 người. Nếu số thành viên giảm xuống dưới 6, đặt cả hai số lượng 5x trong Custom về 0.
- Tổng bộ bài tối đa 200 lá, kể cả bài chia đầu ván.
- Sau khi tách toàn bộ Mèo nổ và Gỡ bom, phải còn ít nhất 4 × N lá để chia.

## 2. Trình tự một lượt

1. Người đang đến lượt có thể đánh từng lá, đánh combo hoặc chuyển thẳng đến bước rút. Không giới hạn số lần đánh hợp lệ trong lượt.
2. Với hành động có thể bị chặn, giải quyết chuỗi Nope trước khi áp dụng hiệu ứng. Nếu lượt chưa kết thúc, người chơi có thể tiếp tục đánh bài.
3. Rút 1 lá trên cùng để kết thúc 1 lượt, trừ khi hiệu ứng đã thay đổi cách rút hoặc kết thúc lượt. Xử lý Mèo nổ ngay nếu rút trúng.
4. Nếu còn lượt phải thực hiện, chính người đó chơi tiếp. Nếu không, chuyển sang người còn sống kế tiếp theo chiều hiện tại, trừ khi hiệu ứng chỉ định người khác.

Hai lượt liên tiếp là hai lượt riêng biệt. Người chơi có thể đánh bài trước mỗi lần rút. Hết bài trên tay không được chia bù. Mọi người được biết số lá còn trong chồng rút.

### Thời gian và xử lý hết giờ

Server quản lý các mốc thời gian và thực hiện hành động khi hết giờ.

| Tình huống                                | Thời hạn | Khi hết giờ                                                                       |
| ----------------------------------------- | -------: | --------------------------------------------------------------------------------- |
| Mỗi lượt chơi                             |  30 giây | Nếu lượt chưa kết thúc, tự động rút 1 lá và xử lý theo quy tắc rút bài.           |
| Phản đòn bằng Nope                        |   5 giây | Chốt hiệu lực hành động theo các lá Nope hợp lệ đã đánh.                          |
| Chọn lá để đưa khi bị Xin bài             |  15 giây | Chọn ngẫu nhiên 1 lá trên tay người được yêu cầu và chuyển cho người xin.         |
| Chọn lá úp sau khi chọn mục tiêu combo 2 lá cùng loại | 10 giây | Server tự chọn ngẫu nhiên đúng 1 lá hợp lệ nếu hết giờ. |
| Gọi tên loại bài sau khi chọn mục tiêu combo 3 lá cùng loại | 10 giây | Hết giờ vẫn mất 3 lá và không nhận được bài. |
| Chọn 1 lá từ chồng bỏ sau combo 5 lá khác loại | 10 giây | Server tự lấy ngẫu nhiên 1 lá hợp lệ đã có trước combo, trừ Mèo nổ. |
| Chọn vị trí đặt lại Mèo nổ sau khi Gỡ bom |  15 giây | Đặt bom vào một vị trí ngẫu nhiên trong chồng rút, giữ nguyên thứ tự các lá khác. |

Mỗi lượt trong chuỗi 2 lượt do Tấn công có 30 giây riêng. Mốc 60 giây để kết nối lại áp dụng khi người chơi mất kết nối.

### Q8–Q11 đã chốt

- **Q8. Đồng hồ lượt** tạm dừng khi chờ Nope, người bị Xin bài chọn lá hoặc người gỡ bom chọn vị trí đặt lại bom. Khi xử lý xong, nếu lượt vẫn tiếp diễn thì đồng hồ chạy tiếp từ số giây còn lại.
- **Q9. Chuỗi Nope** bắt đầu lại thời hạn phản đòn 5 giây sau mỗi lá Nope hợp lệ. Chỉ chốt hiệu lực khi hết thời hạn mới nhất.
- **Q10. Mất kết nối** không làm dừng trận. Các quy tắc hết giờ vẫn áp dụng, kể cả tự động rút bài. Nếu sau 60 giây người chơi chưa kết nối lại và vẫn còn trong ván, server loại người đó và kiểm tra điều kiện kết thúc ván theo mục 6.
- **Q11. Chuyển quyền chủ phòng** diễn ra ngay khi chủ phòng chủ động thoát hoặc khi hết 60 giây mà chủ phòng chưa kết nối lại. Server chọn người tham gia phòng sớm nhất trong số những người còn kết nối.

## 3. Hiệu ứng thẻ

### Lá cơ bản

| Thẻ          | Xử lý trong trận                                                                                                                                                                                                                         |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Mèo nổ       | Xử lý ngay khi rút trúng, kể cả từ đáy. Nếu không có Gỡ bom, người chơi bị loại và bỏ lá bom cùng toàn bộ bài trên tay.                                                                                                                  |
| Gỡ bom (Q23) | Khi rút trúng Mèo nổ, server tự động dùng và bỏ đúng 1 Gỡ bom nếu có. Người chơi chỉ chọn vị trí bí mật đặt lại bom trong 15 giây. Hết giờ, server chọn ngẫu nhiên. Giữ nguyên thứ tự các lá khác. Lần rút vừa rồi vẫn tính là một lượt. |
| Bỏ lượt      | Kết thúc 1 lượt mà không rút bài. Nếu đang phải chơi 2 lượt, sau một Skip vẫn còn 1 lượt.                                                                                                                                                |
| Tấn công     | Kết thúc lượt của bạn. Người kế tiếp chơi 2 lượt. Khi đánh Attack đáp lại Attack, chuyển đúng 2 lượt cho người kế tiếp. Không cộng dồn.                                                                                                  |
| Xáo bài      | Xáo lại chồng rút. Server xáo kín. Người đánh vẫn tiếp tục lượt.                                                                                                                                                                         |
| Xin bài      | Chọn một đối thủ. Họ chọn 1 lá đưa cho bạn. Đối thủ quyết định lá chuyển đi. Chỉ hai bên biết lá nào được chuyển.                                                                                                                        |
| Vô hiệu hóa  | Chặn một hành động hoặc một lá Nope khác. Có thể đánh ngoài lượt trước khi hiệu ứng được thực hiện. Không chặn Mèo nổ, Gỡ bom hoặc combo. Không hoàn tác thông tin đã lộ.                                                                |
| Xem trước    | Xem riêng 3 lá trên cùng hoặc toàn bộ số lá còn lại nếu ít hơn 3 (Q19). Giữ nguyên thứ tự và tiếp tục lượt.                                                                                                                              |

### Lá mở rộng

| Thẻ               | Xử lý trong trận                                                                                                                                                        |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rút từ đáy        | Rút 1 lá dưới cùng thay cho lá trên cùng. Thay thế lần rút kết thúc 1 lượt. Không rút thêm từ trên. Nếu bị Nope, chưa thực hiện lần rút.                                |
| Đảo chiều         | Đảo chiều chơi và kết thúc 1 lượt mà không rút. Với 2 người, người kế tiếp vẫn là đối thủ. Nếu đang chịu 2 lượt, đảo chiều ngay rồi chơi nốt 1 lượt (Q1).               |
| Đổi thứ tự        | Xem riêng 3 lá trên cùng hoặc toàn bộ số lá còn lại nếu ít hơn 3 (Q19). Chỉ được sắp xếp lại các lá vừa xem.                                                            |
| Super Skip        | Chỉ đánh trong lượt của mình. Kết thúc lượt hiện tại và tất cả lượt còn phải chơi mà không rút bài. Có thể bị Nope và được Sao chép như Bỏ lượt (Q2). |
| Mèo hoang         | Thay thế một lá mèo thường trong combo. Không có hiệu ứng riêng khi đánh lẻ. Xem Q3.                                                                                    |
| Tấn công chỉ định | Chọn đối thủ chịu lượt tấn công thay vì người kế tiếp. Kết thúc lượt mà không rút. Đối thủ nhận đúng 2 lượt rồi chuyển người theo chiều hiện tại từ vị trí của họ (Q4). |
| Bịt mắt           | Úp bài của một đối thủ và khóa quyền đánh bài trong lượt kế tiếp của họ. Xem Q5 về thời điểm khóa, phản đòn và gỡ bom.                                                  |
| Sao chép | Dùng lại hiệu ứng lá trên cùng chồng bỏ, kể cả lá bạn vừa đánh. Có thể chọn mục tiêu mới. Xem Q6. |

### Biến thể 5x trong Phase 3.5

- Xem trước 5x cho người đánh xem riêng 5 lá trên cùng và giữ nguyên thứ tự.
- Đổi thứ tự 5x cho người đánh xem riêng và sắp xếp lại 5 lá trên cùng.
- Áp dụng Q19 cho 5x khi còn 1–4 lá. Chỉ xử lý số lá còn lại. Biến thể 3x và 5x cùng ID gốc được tính là hai loại khác nhau khi ghép combo.

### Q19. Khi chồng rút còn ít hơn số lá ghi trên thẻ

Cả hai thẻ vẫn dùng được. Nếu còn 2 lá, Xem trước giữ nguyên thứ tự, còn Đổi thứ tự cho phép giữ nguyên hoặc đổi chỗ 2 lá. Nếu chỉ còn 1 lá, cả hai chỉ cho xem lá đó.

### Mèo thường

Mèo thường chỉ có tác dụng khi ghép combo. Hai lá cùng mẫu có cùng loại. Hai mẫu khác nhau được tính là hai loại riêng.

## 4. Combo và phản đòn

**Q20.** Không được dùng Nope để chặn combo 2, 3 hoặc 5 lá. Server xử lý combo hợp lệ ngay, không mở thời gian phản đòn 5 giây.

Các combo dưới đây theo tài liệu người chơi cung cấp. Có thể ghép lá chức năng mà không kích hoạt hiệu ứng riêng (Q3). Mục tiêu của combo lấy bài từ tay phải còn bài (Q7).

| Bộ bài đánh ra | Người đánh lựa chọn                                                | Kết quả                                                    |
| -------------- | ------------------------------------------------------------------ | ---------------------------------------------------------- |
| 2 lá cùng loại | Một đối thủ có bài                                                 | Lấy ngẫu nhiên 1 lá từ tay họ                              |
| 3 lá cùng loại | Một đối thủ và tên loại bài muốn lấy                               | Nhận 1 lá nếu đối thủ có. Nếu không có, không nhận được gì |
| 5 lá khác loại | Một lá đã có trong chồng bỏ trước khi đánh combo, trừ Mèo nổ (Q22) | Lấy lá đã chọn về tay theo Q3                              |

**Ví dụ xử lý Nope** — A đánh Attack, B đánh Nope. Nếu không ai phản đòn thêm, A tiếp tục lượt cũ. Nếu C chặn Nope của B bằng một Nope nữa, Attack có hiệu lực. Mỗi Nope hợp lệ đảo trạng thái hiệu lực một lần.

Với hành động có thể bị chặn, server phải chốt chuỗi phản đòn trước khi tiết lộ bài, chuyển bài hoặc thay đổi thứ tự chồng rút.

**Q21.** Tất cả lá đã đánh trong chuỗi, kể cả lá bị chặn và các lá Nope, đều vào chồng bỏ dù hiệu ứng cuối cùng có được thực hiện hay không.

## 5. Quyết định đã chốt về các tình huống đặc biệt

Áp dụng Q1–Q7 khi bộ bài có các lá liên quan.

| Mã  | Tình huống                                                | Luật đã chốt                                                                                                                                                                                                                                                  |
| --- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Q1  | Đang chịu 2 lượt và đánh Reverse                          | Đảo chiều ngay, trừ 1 lượt. Người đánh hoàn thành lượt còn lại trước khi chuyển người.                                                                                                                                                                        |
| Q2  | Super Skip khi đang chịu Tấn công | Nếu có hiệu lực, kết thúc cả hai lượt còn lại mà không rút. Nếu bị Nope chặn, giữ nguyên số lượt còn phải chơi. Áp dụng Q6 khi Sao chép. |
| Q3  | Loại bài nào hợp lệ cho combo?                            | Cho phép dùng lá chức năng theo tiêu chí cùng hoặc khác loại của combo. Khi ghép, không kích hoạt hiệu ứng riêng của các lá. Mèo hoang chỉ thay mèo thường khi có ít nhất 1 mèo thường thật. Với bộ 5, chỉ lấy lá đã nằm trong chồng bỏ trước khi đánh combo. |
| Q4  | Targeted Attack khi đang chịu Attack                      | Chuyển đúng 2 lượt, không cộng dồn. Sau đó tiếp tục từ người bị chỉ định theo chiều hiện hành.                                                                                                                                                                |
| Q5  | Blind có khóa gỡ bom hoặc kéo dài cả 2 lượt Attack không? | Khóa đánh bài chủ động và Nope trong đúng 1 lượt của nạn nhân. Vẫn cho gỡ bom. Có thể Nope trước khi Blind có hiệu lực.                                                                                                                                       |
| Q6 | Lá nào được Sao chép? | Chỉ xét lá trên cùng chồng bỏ. Không tìm lùi khi chồng trống, lá trên cùng thuộc combo hoặc không có hiệu ứng chủ động. Không sao chép Nope, Gỡ bom, Mèo nổ hoặc Sao chép. Chọn lại mục tiêu và xử lý Nope như với lá gốc. |
| Q7  | Mục tiêu không có bài                                     | Không cho chọn người hết bài với Favor và combo lấy bài. Nếu không có mục tiêu hợp lệ, khóa hành động.                                                                                                                                          |

## 6. Kết thúc ván và thông tin riêng

### Rời trận và hết hạn kết nối lại

- **2.1. Chủ động rời trận.** Người chơi bị loại ngay khi rời trận, không chờ 60 giây.
- **2.2. Bài trên tay khi bị loại do mất kết nối.** Nếu hết hạn 60 giây theo Q10 và người chơi vẫn còn trong ván, server giữ nguyên bài trên tay người đó và khóa toàn bộ số bài này đến ván mới. Các lá này không vào chồng bỏ và không thể được lấy lại bằng combo.
- **2.3. Mèo nổ khi bị loại do mất kết nối.** Giữ nguyên số lá Mèo nổ trong chồng rút.

### Xác định người thắng và quyền xem

Khi một người bị loại, bỏ qua vị trí của họ trong những lượt sau. Kiểm tra số người còn sống ngay sau khi loại. Nếu chỉ còn một người, người đó thắng và ván kết thúc ngay.

Theo Q15, người bị loại chỉ được xem thông tin công khai. Server chỉ gửi bài trên tay, kết quả xem trước và vị trí đặt bom cho người có quyền xem. Không đưa thông tin riêng vào lịch sử công khai hoặc dữ liệu khôi phục của người khác.

Theo Q16, chơi lại đưa người chơi về phòng chờ, giữ danh sách người chơi và cấu hình phòng. Đặt lại trạng thái sẵn sàng trước khi kiểm tra Q14 cho ván mới.

Theo Q17, server xóa phòng khi không còn ai kết nối trong 60 giây liên tục. Thời hạn này tính từ lúc kết nối cuối cùng rời phòng, độc lập với thời hạn kết nối lại của từng người ở Q10.

## 7. Kiểm thử tối thiểu

- [ ] Q18. Kiểm tra việc chọn ngẫu nhiên người đi đầu ở mỗi ván, kể cả khi chơi lại.
- [x] Xem trước 3x và 5x chỉ hiện cho người đánh sau phản đòn. Kiểm tra chồng còn 1–6 lá, thứ tự rút và việc xóa kết quả khi hết lượt.
- [ ] Xác minh 5x xử lý đúng 1–4 lá còn lại, giữ bí mật thông tin và không ghép cặp 3x với 5x cùng ID gốc.
- [x] Q19. Với 1 lá, cả hai thẻ chỉ cho người đánh xem lá đó. Với 2 lá, chỉ Đổi thứ tự cho phép đổi chỗ. Kiểm tra số lá trong chồng rút giữ nguyên ở cả hai trường hợp.
- [ ] Q20. Với từng combo 2, 3 và 5 lá, server không mở thời gian phản đòn và từ chối Nope nhắm vào combo.
- [x] Q21. Khi Attack bị chặn bởi một Nope hoặc có hiệu lực sau hai Nope, kiểm tra cả Attack và mọi Nope đã đánh đều nằm trong chồng bỏ.
- [x] Q22. Khi chồng bỏ có Mèo nổ từ lần loại người trước, giao diện không cho chọn lá đó và server từ chối yêu cầu lấy nó bằng combo 5 lá.
- [x] Q23. Rút trúng Mèo nổ khi có nhiều Gỡ bom chỉ tiêu tốn 1 lá tự động, kể cả khi bị Bịt mắt hoặc rút từ đáy. Người chơi chỉ chọn vị trí đặt lại bom.

- [x] Q8. Khi lượt còn 12 giây, chờ Nope rồi chờ chọn lá Xin bài. Nếu lượt tiếp tục, đồng hồ vẫn còn 12 giây.
- [ ] Q8. Đặt lại bom không làm chạy lại lượt đã kết thúc.
- [x] Q9. Với Xin bài, Nope hợp lệ ở giây thứ 4 mở lại đủ 5 giây. Mốc hết hạn cũ không được kích hoạt hiệu ứng.
- [ ] Q10. Mất kết nối không ngăn tự động rút khi hết lượt. Kết nối lại trong hạn hủy việc loại do mất kết nối. Nếu hết 60 giây mà chưa quay lại, chỉ loại một lần và kiểm tra người thắng.
- [ ] 2.1. Trong ván hai người, một người chủ động rời trận thì người còn lại thắng ngay.
- [ ] 2.2–2.3. Khi loại do hết hạn kết nối, kiểm tra bài trên tay được giữ nguyên và khóa đến ván mới, chồng bỏ không nhận các lá đó và số Mèo nổ trong chồng rút không đổi.
- [x] Q11. Chủ phòng thoát thì chuyển quyền ngay. Nếu chỉ mất kết nối, giữ quyền trong hạn 60 giây. Khi hết hạn, bỏ qua người mất kết nối dù họ vào phòng sớm hơn.

- [ ] Hết 30 giây, tự động rút đúng 1 lá nếu lượt chưa kết thúc. Không rút thêm nếu đã kết thúc lượt. Kiểm tra cả trường hợp rút trúng Mèo nổ.
- [ ] Khi hết 5 giây phản đòn, giải quyết hành động theo số Nope hợp lệ đã nhận.
- [x] Hết 15 giây Xin bài, chuyển đúng 1 lá ngẫu nhiên từ tay người được yêu cầu. Nếu đã chọn trước hạn, không chuyển thêm.
- [ ] Hết 15 giây đặt bom, chèn bom đúng 1 lần ở vị trí ngẫu nhiên, giữ thứ tự các lá khác và bảo mật vị trí.

- [ ] Các ID duy nhất. Kiểm tra tổng bài và chồng rút của Classic và Extended theo bảng ở mục 1.
- [ ] Custom cho phép 0 hoặc 10 lá mỗi loại thông thường và tổng 200 lá nếu đủ bài để chia. Từ chối khi vượt giới hạn, sai số bom, thiếu Gỡ bom hoặc thiếu bài sau khi tách hai loại này.
- [x] A đánh Attack, B đáp lại bằng Attack, C nhận đúng 2 lượt.
- [x] B chịu 2 lượt, dùng 1 Skip còn 1 lượt. Dùng thêm Skip thì chuyển người mà không rút. Kiểm thử với trạng thái 2 lượt tạo sẵn.
- [x] Attack bị chặn một lần và hai lần cho hai kết quả khác nhau. Không chuyển lượt trước khi chốt phản đòn.
- [x] Rút từ đáy gặp bom vẫn xử lý gỡ bom. Không rút thêm một lá trên cùng.
- [ ] Đặt bom ở đầu, giữa hoặc cuối không làm xáo thứ tự những lá còn lại.
- [ ] Người khác và khán giả không nhận được dữ liệu bí mật khi xem bài, đổi thứ tự hoặc đặt bom.
- [x] Khi đánh bộ 3 Mèo Thường và đối thủ không có lá được gọi tên, không có lá nào được chuyển.
- [x] Q1. B chịu 2 lượt, đánh Reverse thì đảo chiều ngay. B chơi nốt 1 lượt trước khi chuyển người theo chiều mới. Đã thử với trạng thái 2 lượt tạo sẵn.
- [x] Q1. Sau Tấn công, Đảo chiều đổi hướng và giữ lại lượt thứ hai.
- [x] Q2. Từ chối Super Skip ngoài lượt. Kiểm tra khi còn 1 hoặc 2 lượt tạo sẵn, khi bị Nope chặn và khi Nope thứ hai khôi phục hiệu lực. Phân biệt với Bỏ lượt chỉ kết thúc 1 lượt.
- [x] Q2. Super Skip kết thúc cả hai lượt do Tấn công.
- [x] Q2. Kiểm tra Super Skip khi Sao chép hợp lệ.
- [x] Q3. Combo 2 và 3 có thể dùng Mèo hoang nếu có ít nhất một Mèo Thường thật và các Mèo Thường cùng mẫu. Combo 5 vẫn cần năm loại khác nhau và không thể lấy lại lá vừa dùng.
- [x] Q3. Kiểm tra các bộ 2 và 3 lá chức năng cùng loại khi ghép combo, không kích hoạt hiệu ứng riêng.
- [x] Q4. Theo thứ tự A → B → C → D, A đánh Attack, B dùng Tấn công chỉ định lên D. D chơi đúng 2 lượt rồi đến A nếu không có hiệu ứng khác.
- [x] Q5. Có thể Nope trước khi Bịt mắt có hiệu lực. Nếu bị khóa ở lượt đầu trong 2 lượt, người chơi vẫn gỡ bom được, không thể Nope và được đánh bài bình thường ở lượt thứ hai.
- [x] Q6. Chỉ xét lá trên cùng. Không tìm lùi qua lá không hợp lệ. Khi sao chép hiệu ứng có mục tiêu, cho chọn lại đối thủ.
- [ ] Q7. Khi mọi đối thủ hết bài, khóa Xin bài và combo lấy bài từ tay đối thủ.
