# PROJECT: Mèo Lổ — Multiplayer Card Game

## 1. Overview

Thiết kế và xây dựng giao diện web game thẻ bài multiplayer
mang chủ đề những chú mèo tinh nghịch, hài hước và hỗn loạn.

Tên game: Mèo Lổ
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

Theo [phạm vi MVP](MVP.md), game chỉ chơi online với 2–10 người thật.
Backend dùng Node.js, Express và Socket.IO. Server quản lý phòng trong RAM và quyết định trạng thái trận đấu.
Game Engine dùng TypeScript thuần. Dùng Vitest cho unit test và Playwright cho E2E.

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
- Bên trái là logo đầu mèo và chữ Mèo Lổ.
- Bên phải gồm:
  - Avatar và nickname do guest chọn.
  - Nút bật/tắt âm thanh (tạm ẩn trong Phase 1).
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

- Logo game Mèo Lổ kích thước lớn.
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
   - Là CTA nổi bật nhất. Mở sảnh toàn màn hình `/lobby`.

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
- Chọn sức chứa 2–10 người và loại phòng công khai hoặc riêng tư.
- Mỗi lượt có 30 giây chơi. Chọn Riêng tư thì bắt buộc đặt mật khẩu. Phòng công khai không có ô mật khẩu.
- Nút TẠO PHÒNG màu vàng.
- Illustration nhỏ của mèo đang cầm cờ.

### 7.3. JOIN ROOM — Vào phòng

Hiển thị dưới dạng modal.

- Tiêu đề VÀO PHÒNG.
- Hỗ trợ vào phòng trực tiếp bằng liên kết mời, không cần nhập lại mã.
- Ô nhập mã phòng 6 ký tự.
- Mỗi ký tự nằm trong một ô riêng.
- Hỗ trợ paste toàn bộ mã phòng.
- Nút THAM GIA màu xanh lá.
- Hiển thị lỗi bằng ngôn ngữ hài hước.

Ví dụ:
"Phòng này bay màu rồi!"
"Kiểm tra lại mã phòng xem nào!"

### 7.4. Sảnh và phòng chờ

#### Sảnh chơi — /lobby

Giữ header và nút về trang chủ. Sảnh có Tạo phòng, Vào phòng, tìm tên phòng hoặc chủ phòng, lọc theo bộ bài, trạng thái và sức chứa, làm mới và xóa bộ lọc. Trên mobile, mở nhóm bộ lọc bằng nút Lọc.

Ẩn phòng riêng tư. Ưu tiên phòng đang chờ còn chỗ. Phòng đầy và đang chơi hiển thị trạng thái thay cho nút Tham gia. Phòng riêng tư yêu cầu mật khẩu trừ khi có link mời hợp lệ.

#### Phòng chờ

Route: /room/[roomId]

HEADER:

- Nút quay lại.
- Tên phòng.
- Mã phòng lớn.
- Nút sao chép mã.
- Chủ phòng sao chép hoặc đổi link mời. Thành viên khác có thể chia sẻ mã phòng.
- Cài đặt âm thanh.

MAIN:

Chia layout thành hai khu vực.

Khu vực bên trái — 70%:

- Grid tối đa 10 vị trí người chơi.
- Mỗi vị trí là một player card.
- Avatar mèo lớn.
- Tên người chơi.
- Trạng thái sẵn sàng.
- Chủ phòng có icon vương miện và nút kick người chơi. Khi chủ phòng thoát hoặc hết 60 giây chưa kết nối lại, cập nhật vương miện và quyền điều khiển theo chủ mới do server chọn.
- Vị trí trống có viền nét đứt.
- Vị trí trống có nút mời bạn.
- Mỗi nhân vật có một màu nền riêng.

Khu vực bên phải — 30%:

- Thông tin phòng.
- Thiết lập bộ bài Classic, Extended hoặc Custom. Với Custom, hiển thị tổng số lá trên giới hạn 200, cố định số Mèo nổ và áp dụng [giới hạn từng loại](GAME_RULES.md). Chủ phòng có thể khôi phục cấu hình Classic hoặc Extended.
- Danh sách tin nhắn.
- Ô nhập chat.
- Emoji reaction theo phong cách sticker mèo.

BOTTOM:

- Nút BẮT ĐẦU của chủ phòng chỉ khả dụng khi có 2–10 người, mọi thành viên khác đều sẵn sàng và bộ bài hợp lệ.
- Thành viên ngoài chủ phòng có nút SẴN SÀNG.
- Hiển thị số thành viên đã sẵn sàng trên tổng số thành viên ngoài chủ phòng.

Ở phòng chờ, giữ nguyên vị trí người chơi mất kết nối, hủy sẵn sàng và khóa Bắt đầu. Tab mất mạng hiển thị thông báo tự động thử lại. Khi mất kết nối ở phòng chờ hoặc bàn chơi, hiển thị trạng thái mất kết nối và thời gian còn lại trong hạn 60 giây. Trong trận, thông báo rằng ván vẫn tiếp tục và người chơi sẽ bị loại nếu hết hạn chưa quay lại. Khi kết nối lại, đồng bộ trạng thái và đồng hồ với server.

### 7.5. GAME BOARD — Bàn chơi

Bản xem thử tại `/game/preview` theo [ảnh tham chiếu gameplay](references/gameplay.png). Trong phòng online, hiển thị bàn chơi ngay tại `/room/[code]` khi server xác nhận bắt đầu.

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
- Nút hướng dẫn trong thời gian tạm hoãn âm thanh.

TOP RIGHT:

- Nút xem lịch sử trận đấu.
- Nút hướng dẫn.
- Thanh thông báo trạng thái.

OPPONENTS:

- Bố trí tối đa 9 đối thủ xung quanh bàn chơi.
- Phía trên, bên trái và bên phải.
- Mỗi người có avatar, tên và số lượng bài.
- Hiển thị mặt lưng các lá bài trên tay đối thủ.
- Avatar người đang đến lượt chỉ có vòng vàng đếm ngược, không kèm biểu tượng hay số giây. Vòng chuyển đỏ trong 5 giây cuối. Giữa bàn chỉ hiện yêu cầu thao tác, phản đòn hoặc kết quả trận.
- Vòng đếm ngược quanh avatar hiển thị thời gian còn lại của lượt 30 giây theo server. Tạm dừng vòng này khi chờ Nope, chọn lá Xin bài hoặc đặt lại bom. Mỗi Nope hợp lệ đặt lại đồng hồ phản đòn về 5 giây.
- Chỉ hiển thị nút Nope và đồng hồ phản đòn 5 giây với hành động có thể bị chặn. Khi đánh combo, không hiện hai thành phần này. Khi người chơi phải chọn lá cho Xin bài hoặc vị trí đặt lại bom, hiển thị 15 giây cùng thông báo về lựa chọn ngẫu nhiên khi hết giờ.
- Hiển thị bong bóng chat và emoji reaction.

CENTER:

- Bộ bài rút úp mặt.
- Chồng bài đã đánh.
- Số lượng lá bài còn lại.
- Thông báo hành động gần nhất.
- Hiệu ứng khi người chơi sử dụng kỹ năng.

BOTTOM:

- Avatar và tên người chơi hiện tại.
- Căn giữa một hàng bài, xếp các lá cùng loại cạnh nhau theo thứ tự xuất hiện của từng loại.
- Khi đủ chỗ, các lá cách nhau một khoảng nhỏ. Khi thiếu chỗ, tăng độ chồng theo chiều rộng vùng bài và số lá, giữ kích thước lá và không cuộn ngang.
- Nút hành động chính.
- Nút bỏ chọn.
- Nút reaction và chat.

CARD INTERACTION:

- Khi rê chuột, nâng lá lên 17% chiều cao và phóng to 1,12 lần, giữ nguyên vị trí các lá khác.
- Hiển thị tooltip giải thích kỹ năng.
- Click để chọn lá bài.
- Lá bài được chọn có viền vàng và dấu tích. Dùng phím mũi tên trái/phải để di chuyển giữa các lá.
- Hỗ trợ kéo thả lá bài vào giữa bàn.
- Trên mobile, chạm hoặc rê ngón tay để chọn, chạm lại để xác nhận.

Với cặp Mèo Thường cùng loại, chọn hai lá, bấm **COMBO 2** rồi chọn đối thủ có viền vàng. Modal hiển thị avatar, tên, thời gian còn lại và một hàng lá úp tự điều chỉnh độ chồng. Chọn một lần để lấy bài. Không thể đóng bằng Escape hoặc bấm ra ngoài. Chỉ người lấy thấy mặt lá khi lật và bay vào tay. Những người khác thấy mặt lưng.

Chọn thêm lá thứ ba cùng loại để đổi nút thành **COMBO 3**. Sau khi chọn đối thủ, modal hiển thị danh sách loại bài có thể gọi theo cấu hình bộ bài của ván, độc lập với bài trên tay đối thủ. Chọn một loại để gọi ngay. Nếu có, một lá bay về tay. Nếu gọi sai hoặc hết 10 giây, modal thông báo không nhận được bài.

Khi chọn các lá khác loại, nút hành động hiển thị số lá đã chọn trên 5. **COMBO 5** chỉ bật khi đủ 5 loại hợp lệ và chồng bỏ có ít nhất một lá có thể lấy. Modal hiển thị mặt trước các lá hợp lệ, mới nhất trước. Chọn một lá để đưa về tay. Mèo nổ và 5 lá vừa dùng không xuất hiện trong danh sách. Những bản cũ cùng loại vẫn có thể chọn.

Sau khi bị loại, người chơi chỉ xem được thông tin công khai ở chế độ spectate. Ẩn điều khiển đánh bài, mặt bài trên tay đối thủ, kết quả xem trước và vị trí đặt bom.

### 7.6. RESULT — Kết thúc trận đấu

Hiển thị dưới dạng overlay.

- Tiêu đề CHIẾN THẮNG hoặc BAY MÀU.
- Mascot có biểu cảm tương ứng.
- Hiệu ứng confetti khi chiến thắng.
- Kết quả của người chơi trong trận vừa kết thúc.
- Thống kê trận đấu.
- Thời gian trận đấu.
- Nút CHƠI LẠI đưa người chơi về phòng chờ, giữ danh sách người chơi và cấu hình phòng. Các thành viên ngoài chủ phòng cần bấm SẴN SÀNG lại.
- Nút VỀ PHÒNG.
- Nút TRANG CHỦ.

## 8. Card Design

Mỗi người tự chọn bộ giao diện trong Cài đặt. Lựa chọn chỉ ảnh hưởng cách người đó nhìn thấy các lá bài. Classic, Extended và Custom vẫn quyết định thành phần bộ bài.

Hiển thị [ảnh nguyên lá](ASSETS.md#asset-thẻ-bài) theo đúng tỷ lệ, không cắt ảnh hoặc vẽ thêm chữ, icon và khung lên mặt lá. Khi có nhiều ảnh cùng loại, dùng [quy tắc phân bổ](CARDS.md#3-dữ-liệu-và-hình-ảnh). Không tự chuyển sang ảnh của bộ khác.

Gợi ý khi thiết kế ảnh nguyên lá cho bộ Mèo Lổ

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

Các nhóm màu dưới đây chỉ minh họa thiết kế UI. Tra nội dung thẻ trong [danh mục](CARDS.md) và cách xử lý trong [luật chơi](GAME_RULES.md).

Khi chọn lá từ chồng bỏ cho combo 5 lá, không cho chọn Mèo nổ. Khi server tự dùng Gỡ bom, hiển thị ngay lựa chọn vị trí đặt lại bom trong 15 giây.

- Tấn công: Đỏ.
- Phòng thủ: Xanh lá.
- Điều hướng: Xanh dương.
- Đặc biệt: Tím.
- May mắn: Vàng.
- Nguy hiểm: Đen kết hợp đỏ.

Toàn bộ tên, nhân vật, hình ảnh và nhận diện được
thiết kế riêng cho Mèo Lổ.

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

Tạm hoãn âm thanh và các điều khiển liên quan. Giữ đặc tả dưới đây để dùng khi tiếp tục phần này.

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

| Lớp           | Trách nhiệm                                                                                                                                              |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI            | React và Zustand hiển thị dữ liệu server gửi, quản lý tương tác và hiệu ứng cục bộ.                                                                      |
| Game Engine   | TypeScript thuần xử lý luật đã xác nhận, độc lập với React, DOM, Zustand và Socket.IO.                                                                   |
| Network Layer | Node.js, Express và Socket.IO quản lý kết nối, phòng trong RAM và reconnect. Server kiểm tra quyền, gọi engine và gửi trạng thái phù hợp cho từng phiên. |

Cấu trúc dự kiến cho frontend và asset. TurnTimer hiển thị thời gian theo server.

```text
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
```

## 13. Asset Requirements

Tách riêng các thành phần đồ họa để có thể tái sử dụng
và dễ dàng triển khai animation.

- Logo: SVG hoặc PNG transparent.
- Mascot: WebP/PNG transparent.
- Avatar: WebP transparent.
- Decorative elements: SVG.
- Background patterns: SVG hoặc CSS.
- Thẻ bài dùng WebP nguyên lá.
- Sound effects: MP3 hoặc OGG.

Không sử dụng một ảnh screenshot toàn màn hình làm giao diện.

Các button, input, modal, navigation, text và layout
phải được xây dựng bằng HTML/CSS và React components.

Với các asset ngoài thẻ bài, nếu chưa có hình ảnh chính thức, tạo các illustration SVG
tạm thời có cùng phong cách thiết kế và cho phép thay thế
dễ dàng bằng asset chính thức sau này.

## 14. Implementation Requirements

- Code sạch, component có thể tái sử dụng.
- TypeScript strict mode.
- Không sử dụng any tùy tiện.
- Tách biệt presentation và game logic.
- Sử dụng CSS variables cho design tokens.
- Mọi button đều phải có tương tác.
- Chỉ dùng dữ liệu mẫu để xem trước UI và kiểm thử.
- Kiểm tra luồng online từ trang chủ đến phòng chờ, vào trận, xem kết quả và chơi lại.
- Kiểm tra responsive, lint, build, unit test và E2E trước khi hoàn thành.

## 15. Development Priority

Xem [kế hoạch từng giai đoạn và tiêu chí nghiệm thu](PLAN.md).
Dùng [ảnh tham chiếu trang chủ](references/homepage.png) làm chuẩn cho bố cục, màu sắc và phong cách minh họa.
