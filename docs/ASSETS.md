# Mèo Quậy
Chép public/assets vào project. Dùng ảnh docs/references/homepage.png để đối chiếu bố cục.
- /assets/mascots/hero.webp (1254 × 1254) đã gồm mèo, tia nổ và các lá bài. Chuyển động cả cụm.
- /assets/logos/meo-quay.webp (1536 × 1024) có lề trong suốt hai bên. Đặt object-fit contain. PNG cùng tên dùng làm nguồn.
- /assets/logos/cat.svg cho header, đặt chữ MÈO QUẬY bằng HTML bên cạnh.
- Dùng CSS sau cho nền. Các họa tiết cũng có thể đặt riêng với aria-hidden và pointer-events none.

```css
.home {
  background-color: #fff8e7;
  background-image: url('/assets/decorations/paw.svg'), url('/assets/decorations/fish.svg'), url('/assets/decorations/spark.svg'), url('/assets/backgrounds/paper.webp');
  background-position: 6% 13%, 93% 90%, 48% 8%, center;
  background-repeat: no-repeat, no-repeat, no-repeat, repeat;
  background-size: 30px, 48px, 26px, 840px;
}
```
