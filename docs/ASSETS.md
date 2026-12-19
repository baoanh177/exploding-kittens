# Mèo Lổ

## Rà soát trước Phase 1

Đã kiểm tra 16 tệp trong `public/assets/`, tương ứng 14 hình riêng vì mascot chính và logo đều có bản PNG và WebP. Dùng [ảnh tham chiếu 1672 × 941](references/homepage.png) để đối chiếu bố cục.

| Hạng mục             | Tình trạng và cách sử dụng                                                                                                                     |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Mascot và logo chính | Đã có ảnh nền trong suốt. Mascot gồm cả bài bay và hiệu ứng nổ. Có thể chuyển động cả cụm ngay. Chỉ cần tách lớp nếu muốn từng lá bay độc lập. |
| Header và nền        | Có `logos/cat.svg`, `backgrounds/paper.webp` (1254 × 1254) và 4 họa tiết SVG trong `decorations/` gồm paw, fish, spark, bolt.                  |
| Avatar guest         | Đã có 5 avatar mèo riêng trong `avatars/`. Giữ ảnh gốc và dùng phiên bản thu nhỏ khi hiển thị.                                                 |
| Modal Tạo phòng      | Đã có mèo cam cầm cờ đỏ trong `mascots/room-flag.webp` theo [thiết kế mục 7.2](DESIGN.md).                                                     |
| Âm thanh giao diện   | Tạm hoãn. Phase 1 không cần tệp âm thanh.                                                                                                      |
| Chữ tiếng Việt       | Be Vietnam Pro được đóng gói qua Fontsource với các độ đậm 500, 700 và 900.                                                                    |
| Biểu tượng           | Các nút dùng Lucide React. Favicon dùng lại `logos/cat.svg`.                                                                                   |

Đã đủ hình cho Phase 1. Modal Cách chơi và Cài đặt có thể dùng chữ và icon. Ảnh nguyên lá, mặt lưng và mascot kết quả dành cho các giai đoạn sau.

## Avatar và minh họa Tạo phòng đã nhận

Cả 6 tệp đều là WebP nền trong suốt, kích thước gốc 1254 × 1254 px.

| Hình         | Đường dẫn từ thư mục dự án               |
| ------------ | ---------------------------------------- |
| Mèo cam      | `public/assets/avatars/meo-cam.webp`     |
| Mèo đen      | `public/assets/avatars/meo-den.webp`     |
| Mèo trắng    | `public/assets/avatars/meo-trang.webp`   |
| Mèo xanh xám | `public/assets/avatars/meo-xanh.webp`    |
| Mèo tam thể  | `public/assets/avatars/meo-tam-the.webp` |
| Mèo cầm cờ   | `public/assets/mascots/room-flag.webp`   |

## Dùng lại asset trang chủ

- /assets/mascots/hero.webp (1254 × 1254) đã gồm mèo, tia nổ và các lá bài. Chuyển động cả cụm.
- /assets/logos/meo-lo.webp (1536 × 1024) có lề trong suốt hai bên. Đặt object-fit contain. PNG cùng tên dùng làm nguồn.
- /assets/logos/cat.svg cho header, đặt chữ Mèo Lổ bằng HTML bên cạnh.
- Dùng CSS sau cho nền. Các họa tiết cũng có thể đặt riêng với aria-hidden và pointer-events none.

```css
.home {
  background-color: #fff8e7;
  background-image:
    url("/assets/decorations/paw.svg"), url("/assets/decorations/fish.svg"),
    url("/assets/decorations/spark.svg"), url("/assets/backgrounds/paper.webp");
  background-position:
    6% 13%,
    93% 90%,
    48% 8%,
    center;
  background-repeat: no-repeat, no-repeat, no-repeat, repeat;
  background-size: 30px, 48px, 26px, 840px;
}
```

## Asset thẻ bài

Super Skip dùng thư mục `super_skip/`, riêng với Bỏ lượt (`skip/`). Bộ Original đã có `super_skip/01.webp` và `super_skip/02.webp`. Số ảnh không quyết định số lá trong bộ bài.

Mỗi bộ giao diện có thư mục riêng trong `public/assets/cards/`. Đã chuẩn bị `original/` và `meo-lo/`, mỗi bộ có 21 thư mục theo [ID thẻ](CARDS.md).

- Mặt trước là ảnh nguyên lá WebP, gồm cả chữ, khung và hình. Đặt tên `01.webp`, `02.webp`… trong từng thư mục ID. Ví dụ `original/attack/01.webp` và `original/attack/02.webp`.
- Riêng `alter_the_future` và `see_the_future`, đặt ảnh trong thư mục con theo hiệu ứng. Ví dụ `original/alter_the_future/3x/01.webp` và `meo-lo/see_the_future/3x/02.webp`. Mỗi thư mục con đánh số từ `01.webp`.
- Phase 3.5 bổ sung `5x/`. Bộ Original đã có `01.webp` cho cả `see_the_future/5x/` và `alter_the_future/5x/`. Bộ Mèo Lổ còn thiếu hai ảnh này. Không dùng ảnh 3x thay cho 5x hoặc ngược lại.
- Mặt sau đặt ở gốc từng bộ, ví dụ `meo-lo/back.webp`. Giữ nguyên tệp đã có tại `backs/back.webp` cho đến khi xác định bộ tương ứng.
- Một ảnh có thể dùng cho nhiều bản sao cùng loại. Không cần tách icon hoặc minh họa. Không tự lấy ảnh từ bộ khác khi thiếu.
- **Pending** — Cách hiển thị khi bộ đang chọn thiếu hoàn toàn ảnh của một loại thẻ hoặc mặt sau.
