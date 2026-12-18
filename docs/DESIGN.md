# PROJECT: MÈO QUẬY — Multiplayer Card Game

## 1. Overview

Thiết kế và xây dựng giao diện web game thẻ bài multiplayer
mang chủ đề những chú mèo tinh nghịch, hài hước và hỗn loạn.

Tên game: MÈO QUẬY
Ngôn ngữ: Tiếng Việt
Platform: Web (Desktop first, Mobile responsive)
Đối tượng: Người trẻ, nhóm bạn bè chơi game giải trí cùng nhau.

Trải nghiệm tổng thể phải mang cảm giác của một trò chơi thực sự.
Hạn chế tối đa những đặc điểm thường thấy của website thương mại,
landing page hoặc SaaS dashboard.

## 2. Tech Stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Motion (Framer Motion)
- Zustand
- Lucide React
- Howler.js (Sound effects)

Giai đoạn đầu sử dụng mock data và local state.
Chưa cần backend, authentication hoặc WebSocket.
Thiết kế kiến trúc để có thể tích hợp Socket.IO sau này.

## 3. Art Direction

Phong cách chủ đạo:

- Chaotic Cartoon
- Neo-Brutalism
- Comic Pop Art
- Hand-drawn Doodle
- Sticker Art

Visual identity:

- Hài hước, tinh nghịch, năng động, có chút điên rồ.
- Nhân vật mèo có biểu cảm phóng đại.
- Nét vẽ tay với đường viền đen dày.
- Màu sắc tươi sáng, độ tương phản cao.
- Đổ bóng cứng, không sử dụng blur.
- Các thành phần có cảm giác như sticker được dán lên giấy.
- Sử dụng halftone dots, comic burst, speed lines.
- Một số thành phần có thể xoay nhẹ từ -5deg đến 5deg.
- Background có texture giấy nhẹ.

Tránh sử dụng:

- Glassmorphism.
- Gradient tím xanh kiểu công nghệ.
- Giao diện SaaS dashboard.
- Shadow mềm kiểu Material Design.
- Quá nhiều container hoặc card lồng nhau.
- Emoji thay thế cho hình minh họa chính.
- Giao diện quá sạch sẽ, nghiêm túc hoặc corporate.

## 4. Color System

--color-primary: #FFDA2D;
--color-danger: #FF4848;
--color-success: #83E377;
--color-info: #65B5FF;
--color-special: #B794F6;
--color-orange: #FF963F;
--color-background: #FFF8E7;
--color-surface: #FFFFFF;
--color-ink: #171717;
--color-muted: #E8DCC5;

Màu vàng là màu nhận diện chính.
Màu đỏ sử dụng cho nguy hiểm và tấn công.
Màu xanh lá sử dụng cho phòng thủ và trạng thái sẵn sàng.
Màu xanh dương sử dụng cho hành động phụ.
Màu tím sử dụng cho kỹ năng đặc biệt.

## 5. Typography

- Logo: Custom hand-drawn lettering.
- Heading: Be Vietnam Pro ExtraBold / Black.
- Body: Nunito ExtraBold hoặc Be Vietnam Pro.
- Decorative text: Patrick Hand hoặc font viết tay tương đương.

Ưu tiên font hỗ trợ đầy đủ dấu tiếng Việt.

Font weight:
- Logo: 900.
- Heading: 800–900.
- Button: 800–900.
- Body: 500–700.

Tiêu đề lớn có thể sử dụng uppercase.
Một số typography sử dụng stroke đen và text shadow cứng.

## 6. Design System

### Button

- Border: 3–4px solid #171717.
- Border radius: 14–20px.
- Box shadow: 0 6px 0 #171717.
- Font weight: 800–900.
- Icon kết hợp text.
- Background sử dụng màu solid.

Hover:
- translateY(-4px).
- Shadow tăng lên 10px.
- Có thể rotate nhẹ 1deg.

Active:
- translateY(5px).
- Shadow giảm xuống 1px.
- Tạo cảm giác nhấn nút vật lý.

### Modal

- Background màu kem hoặc trắng.
- Border đen 4px.
- Border radius 24px.
- Shadow cứng 8px 8px.
- Nút đóng hình tròn màu đỏ.
- Animation xuất hiện dạng spring, scale và rotate nhẹ.

### Avatar

- Hình tròn.
- Viền đen 3px.
- Background màu riêng biệt theo người chơi.
- Sử dụng hình minh họa các chú mèo.
- Có trạng thái active, ready, disconnected, eliminated.

### Input

- Background trắng.
- Border đen 3px.
- Border radius 12px.
- Focus có shadow vàng.
- Font chữ đậm, dễ đọc.

## 7. Layout & Screens

### 7.1. HOME — Trang chủ

Route: /

Full viewport 100dvh.
Không xuất hiện scrollbar ở desktop thông thường.

HEADER:

- Cao khoảng 72px.
- Border bottom đen 3px.
- Bên trái là logo đầu mèo và chữ MÈO QUẬY.
- Bên phải gồm:
  - Avatar và tên người chơi.
  - Nút bật/tắt âm thanh.
  - Nút cài đặt.

MAIN CONTENT:

Chia thành hai cột, căn giữa theo chiều dọc.

LEFT COLUMN — 55%

- Illustration mascot kích thước lớn.
- Một chú mèo tuxedo đen trắng.
- Đeo khăn quàng cổ màu đỏ.
- Biểu cảm tinh nghịch, gian xảo.
- Đang nhảy và cầm các lá bài.
- Phía sau là comic burst màu vàng.
- Xung quanh có các lá bài bay, ngôi sao, tia sét.
- Animation floating nhẹ.

RIGHT COLUMN — 45%

- Logo game MÈO QUẬY kích thước lớn.
- Chữ MÈO màu vàng.
- Chữ QUẬY màu đỏ.
- Viền đen dày, ngoài cùng có viền sticker trắng.
- Logo hơi nghiêng, có cá tính.

Bên dưới logo:

1. Nút CHƠI NGAY
   - Full width.
   - Background vàng.
   - Icon Play.
   - Height 88–104px.
   - Là CTA nổi bật nhất.

2. Hai nút nằm ngang, chia đều chiều rộng.
   - Tạo phòng: màu xanh dương, icon Plus.
   - Vào phòng: màu xanh lá, icon LogIn.

3. Nút Cách chơi
   - Dạng text underline.
   - Icon BookOpen.
   - Căn giữa.

BACKGROUND:

- Màu kem #FFF8E7.
- Texture giấy nhẹ.
- Pattern xương cá, dấu chân mèo, ngôi sao, tia sét.
- Pattern có opacity thấp.
- Phân bố ngẫu nhiên, tránh gây rối mắt.

Không cần footer, slogan, marketing content hoặc section giới thiệu.

### 7.2. CREATE ROOM — Tạo phòng

Hiển thị dưới dạng modal.

- Tiêu đề TẠO PHÒNG.
- Tên phòng.
- Số lượng người chơi từ 2 đến 6.
- Thời gian mỗi lượt.
- Chế độ công khai hoặc riêng tư.
- Mật khẩu tùy chọn.
- Cho phép thêm bot.
- Nút TẠO PHÒNG màu vàng.
- Illustration nhỏ của mèo đang cầm cờ.

### 7.3. JOIN ROOM — Vào phòng

Hiển thị dưới dạng modal.

- Tiêu đề VÀO PHÒNG.
- Ô nhập mã phòng 6 ký tự.
- Mỗi ký tự nằm trong một ô riêng.
- Hỗ trợ paste toàn bộ mã phòng.
- Nút THAM GIA màu xanh lá.
- Hiển thị lỗi bằng ngôn ngữ hài hước.

Ví dụ:
"Phòng này bay màu rồi!"
"Kiểm tra lại mã phòng xem nào!"

### 7.4. LOBBY — Phòng chờ

Route: /room/[roomId]

HEADER:

- Nút quay lại.
- Tên phòng.
- Mã phòng lớn.
- Nút sao chép mã.
- Nút chia sẻ liên kết.
- Cài đặt âm thanh.

MAIN:

Chia layout thành hai khu vực.

Khu vực bên trái — 70%:

- Grid 6 vị trí người chơi.
- Mỗi vị trí là một player card.
- Avatar mèo lớn.
- Tên người chơi.
- Trạng thái sẵn sàng.
- Chủ phòng có icon vương miện.
- Vị trí trống có viền nét đứt.
- Vị trí trống có nút mời bạn hoặc thêm bot.
- Mỗi nhân vật có một màu nền riêng.

Khu vực bên phải — 30%:

- Thông tin phòng.
- Thiết lập trận đấu.
- Danh sách tin nhắn.
- Ô nhập chat.
- Quick reactions bằng sticker mèo.

BOTTOM:

- Chủ phòng có nút BẮT ĐẦU.
- Người chơi có nút SẴN SÀNG.
- Hiển thị số người đã sẵn sàng.

### 7.5. GAME BOARD — Bàn chơi

Route: /game/[gameId]

Đây là màn hình quan trọng nhất.

Sử dụng toàn bộ viewport.
Ẩn header của trang chủ.
Giảm tối đa các chi tiết trang trí không cần thiết.

BACKGROUND:

- Màu kem hoặc xanh mint nhạt.
- Có thể sử dụng bàn chơi hình oval màu xanh teal.
- Texture nhẹ.
- Tạo cảm giác đang ngồi quanh một bàn bài thực tế.

TOP LEFT:

- Mã phòng.
- Nút menu.
- Nút âm thanh.

TOP RIGHT:

- Nút xem lịch sử trận đấu.
- Nút hướng dẫn.
- Thanh thông báo trạng thái.

OPPONENTS:

- Bố trí đối thủ xung quanh bàn chơi.
- Phía trên, bên trái và bên phải.
- Mỗi người có avatar, tên và số lượng bài.
- Hiển thị mặt lưng các lá bài trên tay đối thủ.
- Người đang đến lượt có viền vàng nổi bật.
- Countdown dạng vòng tròn quanh avatar.
- Có thể hiển thị bong bóng chat và reaction.

CENTER:

- Bộ bài rút úp mặt.
- Chồng bài đã đánh.
- Số lượng lá bài còn lại.
- Thông báo hành động gần nhất.
- Hiệu ứng khi người chơi sử dụng kỹ năng.

BOTTOM:

- Avatar và tên người chơi hiện tại.
- Các lá bài trên tay xếp hình quạt.
- Các lá bài chồng lên nhau một phần.
- Nút hành động chính.
- Nút bỏ chọn.
- Nút reaction và chat.

CARD INTERACTION:

- Hover lá bài sẽ nâng lên khoảng 40px.
- Phóng to 1.15 lần.
- Hiển thị tooltip giải thích kỹ năng.
- Click để chọn lá bài.
- Lá bài được chọn có outline vàng.
- Hỗ trợ kéo thả lá bài vào giữa bàn.
- Trên mobile, chạm để xem và chạm lần nữa để xác nhận.

### 7.6. RESULT — Kết thúc trận đấu

Hiển thị dưới dạng overlay.

- Tiêu đề CHIẾN THẮNG hoặc BAY MÀU.
- Mascot có biểu cảm tương ứng.
- Hiệu ứng confetti khi chiến thắng.
- Bảng xếp hạng người chơi.
- Thống kê trận đấu.
- Thời gian trận đấu.
- Nút CHƠI LẠI.
- Nút VỀ PHÒNG.
- Nút TRANG CHỦ.

## 8. Card Design

Thiết kế hệ thống thẻ bài nguyên bản.

- Tỷ lệ 5:7.
- Border đen 3px.
- Border radius 12px.
- Mỗi loại bài có màu nhận diện riêng.
- Tên lá bài nằm phía trên.
- Illustration chiếm khoảng 60% diện tích.
- Mô tả kỹ năng ngắn gọn nằm phía dưới.
- Icon phân loại nằm ở góc.
- Có texture giấy nhẹ.

Mặt sau lá bài:

- Màu đỏ hoặc vàng.
- Logo đầu mèo ở giữa.
- Pattern dấu chân mèo.
- Viền đen và viền trắng bên trong.

Các nhóm bài mẫu phục vụ thiết kế UI:

- Tấn công: Đỏ.
- Phòng thủ: Xanh lá.
- Điều hướng: Xanh dương.
- Đặc biệt: Tím.
- May mắn: Vàng.
- Nguy hiểm: Đen kết hợp đỏ.

Toàn bộ tên, nhân vật, hình ảnh và nhận diện được
thiết kế riêng cho Mèo Quậy.

## 9. Animation & Micro-interactions

Sử dụng Motion để triển khai.

- Button hover và press.
- Mascot có chuyển động thở nhẹ.
- Lá bài trang trí floating.
- Logo có animation spring khi vào trang.
- Modal xuất hiện bằng scale và rotate.
- Chia bài lần lượt đến từng người chơi.
- Rút bài bằng animation di chuyển và lật 3D.
- Đánh bài bay từ tay người chơi xuống bàn.
- Lá bài va xuống bàn tạo hiệu ứng impact.
- Screen shake nhẹ khi có sự kiện nguy hiểm.
- Confetti khi chiến thắng.
- Reaction nổi lên và biến mất.

Thời lượng tham khảo:

- Button interaction: 100–150ms.
- Modal: 250–350ms.
- Card movement: 300–500ms.
- Page transition: 250–400ms.

Ưu tiên transform và opacity để đảm bảo hiệu năng.
Hỗ trợ prefers-reduced-motion.

## 10. Sound Design

Chuẩn bị hệ thống âm thanh cho:

- Button click.
- Button hover.
- Card draw.
- Card flip.
- Card placement.
- Countdown.
- Cat meow.
- Explosion.
- Victory.
- Defeat.

Cho phép bật/tắt âm thanh và lưu thiết lập vào localStorage.

## 11. Responsive

Desktop:
- Thiết kế chuẩn trên viewport 1440x900.
- Tối ưu cả màn hình 1366x768 và 1920x1080.
- Không phụ thuộc vào kích thước cố định.

Tablet:
- Thu nhỏ mascot.
- Điều chỉnh khoảng cách và kích thước button.

Mobile:
- Trang chủ chuyển thành layout một cột.
- Mascot nằm phía trên.
- Logo và các nút hành động nằm phía dưới.
- Bàn chơi ưu tiên không gian cho các lá bài.
- Hỗ trợ touch interaction.
- Sử dụng 100dvh và safe-area-inset.
- Không phụ thuộc vào hover.

## 12. Component Architecture

src/
  app/
    page.tsx
    room/[roomId]/page.tsx
    game/[gameId]/page.tsx

  components/
    ui/
      Button.tsx
      Modal.tsx
      Input.tsx
      Avatar.tsx
      Tooltip.tsx
      IconButton.tsx

    home/
      HomeHeader.tsx
      GameLogo.tsx
      Mascot.tsx
      MainMenu.tsx
      CreateRoomModal.tsx
      JoinRoomModal.tsx
      HowToPlayModal.tsx

    lobby/
      PlayerSlot.tsx
      PlayerGrid.tsx
      RoomSettings.tsx
      RoomChat.tsx

    game/
      GameBoard.tsx
      PlayingCard.tsx
      CardHand.tsx
      DrawPile.tsx
      DiscardPile.tsx
      Opponent.tsx
      TurnTimer.tsx
      ActionBar.tsx
      GameHistory.tsx
      GameResult.tsx

    effects/
      ComicBurst.tsx
      FloatingCards.tsx
      Confetti.tsx
      DoodleBackground.tsx

  stores/
    useGameStore.ts
    useRoomStore.ts
    useSettingsStore.ts

  hooks/
  types/
  mocks/
  lib/

public/
  assets/
    mascots/
    avatars/
    cards/
    backgrounds/
    decorations/
    sounds/
    logos/

## 13. Asset Requirements

Tách riêng các thành phần đồ họa để có thể tái sử dụng
và dễ dàng triển khai animation.

- Logo: SVG hoặc PNG transparent.
- Mascot: WebP/PNG transparent.
- Avatar: WebP transparent.
- Decorative elements: SVG.
- Background patterns: SVG hoặc CSS.
- Card illustration: WebP transparent.
- Sound effects: MP3 hoặc OGG.

Không sử dụng một ảnh screenshot toàn màn hình làm giao diện.

Các button, input, modal, navigation, text và layout
phải được xây dựng bằng HTML/CSS và React components.

Nếu chưa có hình ảnh chính thức, tạo các illustration SVG
tạm thời có cùng phong cách thiết kế và cho phép thay thế
dễ dàng bằng asset chính thức sau này.

## 14. Implementation Requirements

- Code sạch, component có thể tái sử dụng.
- TypeScript strict mode.
- Không sử dụng any tùy tiện.
- Tách biệt presentation và game logic.
- Sử dụng CSS variables cho design tokens.
- Mọi button đều phải có tương tác.
- Mock data đầy đủ để trải nghiệm các màn hình.
- Có thể đi từ trang chủ đến phòng chờ, vào trận và kết thúc trận.
- Không để lại các nút bấm không hoạt động.
- Không tích hợp backend trong giai đoạn này.
- Kiểm tra responsive và build trước khi hoàn thành.

## 15. Development Priority

Phase 1:
- Design System.
- Trang chủ.
- Modal tạo phòng.
- Modal vào phòng.
- Modal hướng dẫn.
- Modal cài đặt.

Phase 2:
- Phòng chờ.
- Player slots.
- Chat.
- Room settings.

Phase 3:
- Bàn chơi.
- Thiết kế lá bài.
- Animation tương tác.
- Mock gameplay.

Phase 4:
- Màn hình kết quả.
- Sound effects.
- Responsive.
- Performance optimization.

Bắt đầu với Phase 1.
Tập trung chất lượng visual và trải nghiệm tương tác.
Sử dụng hình ảnh tham chiếu được cung cấp làm chuẩn
cho art direction, bố cục, màu sắc và phong cách minh họa.