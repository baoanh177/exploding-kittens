# Mèo Lổ — Danh mục thẻ bài

Dùng file này để tra ID, tên hiển thị, số lượng và nội dung trên mặt thẻ. [Luật chơi](GAME_RULES.md) quyết định cách xử lý hiệu ứng, combo và ngoại lệ.

Danh mục đã chốt 21 nhóm thẻ, gồm 16 loại ban đầu và 5 mẫu mèo thường. Tên tiếng Việt là nhãn giao diện có thể chỉnh sửa. ID gốc dùng chung cho dữ liệu, bản dịch và hình minh họa. Hai nhóm có biến thể 3x và 5x nên có 23 lựa chọn riêng từ 6 người.

## 1. Danh mục và số lượng

[MVP](MVP.md) hỗ trợ Classic, Extended và Custom. Custom dùng chung danh mục ID và tuân theo [giới hạn tùy chỉnh](GAME_RULES.md).

**Gốc** là số lượng chủ dự án ghi trong danh sách ban đầu. Dấu — nghĩa là chưa chỉ định. Hai cột còn lại là cấu hình đã chốt cho **5 người**, tính cả bài chia đầu ván. Số 0 nghĩa là loại thẻ đó không xuất hiện trong cấu hình tương ứng.

| ID                 | English          | Tiếng Việt        | Gốc | Classic | Extended |
| ------------------ | ---------------- | ----------------- | --: | ------: | -------: |
| `exploding_kitten` | Exploding Kitten | Mèo nổ            |   4 |       4 |        4 |
| `defuse`           | Defuse           | Gỡ bom            |   6 |       6 |        6 |
| `skip`             | Skip             | Bỏ lượt           |   4 |       4 |        4 |
| `attack`           | Attack           | Tấn công          |   4 |       4 |        4 |
| `shuffle`          | Shuffle          | Xáo bài           |   4 |       4 |        4 |
| `favor`            | Favor            | Xin bài           |   4 |       4 |        4 |
| `nope`             | Nope             | Vô hiệu hóa       |   5 |       5 |        6 |
| `see_the_future`   | See the Future   | Xem trước         |   5 |       5 |        5 |
| `draw_from_bottom` | Draw from Bottom | Rút từ đáy        |   1 |       0 |        4 |
| `reverse`          | Reverse          | Đảo chiều         |   — |       0 |        4 |
| `alter_the_future` | Alter the Future | Đổi thứ tự        |   — |       0 |        3 |
| `super_skip`       | Super Skip       | Super Skip        |   — |       0 |        2 |
| `feral_cat`        | Feral Cat        | Mèo hoang         |   — |       0 |        4 |
| `targeted_attack`  | Targeted Attack  | Tấn công chỉ định |   — |       0 |        3 |
| `blind`            | Blind            | Bịt mắt           |   — |       0 |        2 |
| `copycat`          | Copycat          | Sao chép          |   — |       0 |        2 |
| `sushi_cat`        | Sushi Cat        | Mèo Sushi         |   — |       4 |        4 |
| `ninja_cat`        | Ninja Cat        | Mèo Ninja         |   — |       4 |        4 |
| `pirate_cat`       | Pirate Cat       | Mèo Hải Tặc       |   — |       4 |        4 |
| `astronaut_cat`    | Astronaut Cat    | Mèo Phi Hành Gia  |   — |       4 |        4 |
| `cowboy_cat`       | Cowboy Cat       | Mèo Cao Bồi       |   — |       4 |        4 |
| **Tổng**           |                  |                   |     |  **56** |   **81** |

Extended cho 5 người gồm 61 lá thuộc 16 loại đầu và 20 lá mèo thường. So với cột Gốc, Vô hiệu hóa tăng từ 5 lên 6 và Rút từ đáy tăng từ 1 lên 4.

### Classic cho 2–5 người

Giữ nguyên 46 lá ngoài Mèo nổ và Gỡ bom của cột Classic. Số Mèo nổ lần lượt là 1, 2, 3, 4 và số Gỡ bom là 4, 6, 6, 6. Xem [quy mô từng ván](GAME_RULES.md) để đối chiếu tổng và số lá còn lại sau khi chia.

### Extended cho 2–5 người

Đã chốt số lượng Extended cho 2–5 người. Super Skip và Bỏ lượt là hai loại thẻ riêng.

| Loại thẻ          | 2 người | 3 người | 4 người | 5 người |
| ----------------- | ------: | ------: | ------: | ------: |
| Mèo nổ            |       1 |       2 |       3 |       4 |
| Gỡ bom            |       3 |       4 |       5 |       6 |
| Bỏ lượt           |       2 |       3 |       4 |       4 |
| Tấn công          |       2 |       3 |       4 |       4 |
| Xáo bài           |       2 |       2 |       3 |       4 |
| Xin bài           |       2 |       2 |       3 |       4 |
| Vô hiệu hóa       |       3 |       4 |       5 |       6 |
| Xem trước         |       2 |       3 |       4 |       5 |
| Rút từ đáy        |       1 |       2 |       3 |       4 |
| Đảo chiều         |       1 |       2 |       3 |       4 |
| Đổi thứ tự        |       1 |       2 |       3 |       3 |
| Super Skip        |       1 |       1 |       2 |       2 |
| Mèo hoang         |       2 |       2 |       3 |       4 |
| Tấn công chỉ định |       1 |       2 |       3 |       3 |
| Bịt mắt           |       1 |       1 |       2 |       2 |
| Sao chép          |       1 |       1 |       2 |       2 |
| Mèo Sushi         |       2 |       3 |       3 |       4 |
| Mèo Ninja         |       2 |       3 |       3 |       4 |
| Mèo Hải Tặc       |       2 |       3 |       3 |       4 |
| Mèo Phi Hành Gia  |       2 |       3 |       3 |       4 |
| Mèo Cao Bồi       |       2 |       3 |       3 |       4 |
| **Tổng**          |  **36** |  **51** |  **67** |  **81** |

Mọi cấu hình Extended đều có đủ 21 loại thẻ và còn 1 Gỡ bom trong chồng rút sau khi chia. Mỗi mẫu mèo thường có 2 bản ở ván 2 người, 3 bản ở ván 3–4 người và 4 bản ở ván 5 người. Ở ván 2 người, bộ ba cùng mẫu mèo cần Mèo hoang theo Q3. Độ cân bằng chưa được kiểm chứng qua chơi thử.

## 2. Mô tả ngắn trên mặt thẻ

### Lá cơ bản

| Thẻ         | Nội dung hiển thị                                                        |
| ----------- | ------------------------------------------------------------------------ |
| Mèo nổ      | Tự động dùng 1 Gỡ bom nếu có. Nếu không, bạn bị loại.                    |
| Gỡ bom      | Tự động dùng khi rút trúng Mèo nổ. Chọn vị trí bí mật đặt lại bom.       |
| Bỏ lượt     | Kết thúc 1 lượt mà không rút bài.                                        |
| Tấn công    | Kết thúc lượt của bạn. Người kế tiếp chơi 2 lượt.                        |
| Xáo bài     | Xáo lại chồng rút.                                                       |
| Xin bài     | Chọn một đối thủ còn bài. Họ chọn 1 lá đưa cho bạn.                      |
| Vô hiệu hóa | Chặn hành động hoặc Nope khác. Không chặn combo, Mèo nổ hay Gỡ bom.      |
| Xem trước   | Xem riêng 3 lá trên cùng, hoặc tất cả nếu còn ít hơn. Giữ nguyên thứ tự. |

### Lá mở rộng

| Thẻ               | Nội dung hiển thị                                                                             |
| ----------------- | --------------------------------------------------------------------------------------------- |
| Rút từ đáy        | Rút 1 lá dưới cùng thay cho lá trên cùng.                                                     |
| Đảo chiều         | Đảo chiều chơi và kết thúc 1 lượt mà không rút.                                               |
| Đổi thứ tự        | Xem riêng và sắp xếp lại 3 lá trên cùng, hoặc tất cả nếu còn ít hơn.                          |
| Super Skip        | Chỉ đánh trong lượt của bạn. Kết thúc tất cả lượt còn lại mà không rút bài. |
| Mèo hoang         | Thay 1 mèo thường trong combo có ít nhất 1 mèo thường thật.                                   |
| Tấn công chỉ định | Kết thúc lượt không cần rút. Chọn đối thủ chơi đúng 2 lượt.                                   |
| Bịt mắt           | Úp bài đối thủ. Lượt kế tiếp, họ không được đánh bài hay dùng Nope, vẫn được Gỡ bom.          |
| Sao chép          | Sao chép hành động chủ động cuối của người vừa kết thúc lượt nếu hợp lệ. Có thể đổi mục tiêu. |

### Mèo thường

Mỗi mẫu mèo là một loại riêng. Bốn bản sao của Mèo Sushi cùng loại với nhau. Mèo Sushi và Mèo Ninja khác loại dù đều thuộc nhóm mèo thường. Dùng biểu tượng riêng ở góc trên mỗi mẫu để nhận biết khi xòe bài.

**Mô tả chung trên thẻ** — Ghép với các lá khác để tạo combo.

## 3. Dữ liệu và hình ảnh

- Dùng ID ở mục 1 làm khóa ổn định cho logic, bản dịch và tên thư mục ảnh. Tên hiển thị có thể thay đổi.
- Phân biệt `cardId` (loại thẻ) với `instanceId` (một lá cụ thể trong ván). Ví dụ hai lá Skip có cùng `cardId` nhưng khác `instanceId`.
- Số lượng thuộc cấu hình bộ bài. Không gắn số lượng cố định vào component React hoặc hàm xử lý hiệu ứng.
- Xem trước và Đổi thứ tự dùng chung ID gốc cho các biến thể `3x` và `5x`. Ghi rõ biến thể khi chọn hiệu ứng và ảnh. Chỉ chọn ngẫu nhiên giữa các ảnh cùng biến thể.
- Mỗi bộ giao diện dùng [ảnh nguyên lá](ASSETS.md#asset-thẻ-bài). Một `cardId` có thể có nhiều ảnh. Phân bổ ngẫu nhiên, ưu tiên dùng hết các ảnh trước khi lặp. Giữ ảnh ổn định cho từng `instanceId` trong ván khi dùng cùng bộ giao diện.

## 4. Phân bổ cho 6–10 người

Đã duyệt các số lượng dưới đây. Giữ nguyên cấu hình 2–5 người ở mục 1. Dùng số người thực sự bắt đầu ván để chọn cột, kể cả khi phòng còn chỗ.

Mỗi người nhận 4 lá ngoài Mèo nổ và Gỡ bom cùng 1 Gỡ bom. Với N người, cả hai bộ dùng N − 1 Mèo nổ và N + 1 Gỡ bom. Sau khi chia còn 1 Gỡ bom trong chồng rút. Các số lượng còn lại dựa trên tỷ lệ bộ 5 người, điều chỉnh để chồng rút tăng theo số người và mỗi mẫu mèo thường có số bản bằng nhau. Cần chơi thử để đánh giá cân bằng.

Phase 3.5 bổ sung Xem trước 5x và Đổi thứ tự 5x. Thêm mỗi biến thể 1 lá cho 6–7 người, 2 lá cho 8–10 người trong Extended. Giữ nguyên số lá 3x, bộ Classic và các bộ có sẵn cho 2–5 người. Cho chủ phòng chỉnh riêng từng biến thể trong Custom. 3x và 5x là hai loại khác nhau khi ghép combo. Chỉ cho phép 5x từ 6 người, kể cả trong Custom.

### Classic

| Loại thẻ | 6 người | 7 người | 8 người | 9 người | 10 người |
|---|---:|---:|---:|---:|---:|
| Mèo nổ | 5 | 6 | 7 | 8 | 9 |
| Gỡ bom | 7 | 8 | 9 | 10 | 11 |
| Bỏ lượt | 5 | 5 | 7 | 7 | 8 |
| Tấn công | 5 | 5 | 7 | 7 | 8 |
| Xáo bài | 5 | 5 | 7 | 7 | 8 |
| Xin bài | 5 | 5 | 7 | 7 | 8 |
| Vô hiệu hóa | 6 | 7 | 8 | 9 | 10 |
| Xem trước 3x | 6 | 7 | 8 | 9 | 10 |
| Xem trước 5x | 0 | 0 | 0 | 0 | 0 |
| Rút từ đáy | 0 | 0 | 0 | 0 | 0 |
| Đảo chiều | 0 | 0 | 0 | 0 | 0 |
| Đổi thứ tự 3x | 0 | 0 | 0 | 0 | 0 |
| Đổi thứ tự 5x | 0 | 0 | 0 | 0 | 0 |
| Super Skip | 0 | 0 | 0 | 0 | 0 |
| Mèo hoang | 0 | 0 | 0 | 0 | 0 |
| Tấn công chỉ định | 0 | 0 | 0 | 0 | 0 |
| Bịt mắt | 0 | 0 | 0 | 0 | 0 |
| Sao chép | 0 | 0 | 0 | 0 | 0 |
| Mèo Sushi | 5 | 6 | 6 | 7 | 8 |
| Mèo Ninja | 5 | 6 | 6 | 7 | 8 |
| Mèo Hải Tặc | 5 | 6 | 6 | 7 | 8 |
| Mèo Phi Hành Gia | 5 | 6 | 6 | 7 | 8 |
| Mèo Cao Bồi | 5 | 6 | 6 | 7 | 8 |
| **Tổng** | 69 | 78 | 90 | 99 | 112 |
| **Chồng rút sau khi chia** | 39 | 43 | 50 | 54 | 62 |

### Extended

| Loại thẻ | 6 người | 7 người | 8 người | 9 người | 10 người |
|---|---:|---:|---:|---:|---:|
| Mèo nổ | 5 | 6 | 7 | 8 | 9 |
| Gỡ bom | 7 | 8 | 9 | 10 | 11 |
| Bỏ lượt | 5 | 5 | 7 | 7 | 8 |
| Tấn công | 5 | 5 | 7 | 7 | 8 |
| Xáo bài | 5 | 5 | 7 | 7 | 8 |
| Xin bài | 5 | 5 | 7 | 7 | 8 |
| Vô hiệu hóa | 7 | 8 | 10 | 10 | 10 |
| Xem trước 3x | 6 | 7 | 8 | 9 | 10 |
| Xem trước 5x | 1 | 1 | 2 | 2 | 2 |
| Rút từ đáy | 5 | 6 | 6 | 7 | 8 |
| Đảo chiều | 5 | 6 | 6 | 7 | 8 |
| Đổi thứ tự 3x | 4 | 4 | 5 | 5 | 6 |
| Đổi thứ tự 5x | 1 | 1 | 2 | 2 | 2 |
| Super Skip | 2 | 3 | 3 | 4 | 4 |
| Mèo hoang | 5 | 6 | 6 | 7 | 8 |
| Tấn công chỉ định | 4 | 4 | 5 | 5 | 6 |
| Bịt mắt | 2 | 3 | 3 | 4 | 4 |
| Sao chép | 2 | 3 | 3 | 4 | 4 |
| Mèo Sushi | 5 | 6 | 6 | 7 | 8 |
| Mèo Ninja | 5 | 6 | 6 | 7 | 8 |
| Mèo Hải Tặc | 5 | 6 | 6 | 7 | 8 |
| Mèo Phi Hành Gia | 5 | 6 | 6 | 7 | 8 |
| Mèo Cao Bồi | 5 | 6 | 6 | 7 | 8 |
| **Tổng** | 101 | 116 | 133 | 147 | 164 |
| **Chồng rút sau khi chia** | 71 | 81 | 93 | 102 | 114 |

### Custom

Giới hạn tổng là 200 lá, bao gồm bài đã chia. Giữ các giới hạn còn lại ở [mục 1 của luật chơi](GAME_RULES.md). Giới hạn mới cho phép khôi phục cả bộ Extended 10 người gồm 164 lá trong Custom.
