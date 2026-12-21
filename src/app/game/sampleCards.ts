import { cards } from "../../rooms";
import { kind, normalCat } from "../../match";

export const back = "/assets/cards/backs/back.webp";
const paths = [
  "exploding_kitten",
  "defuse",
  "skip",
  "attack",
  "shuffle",
  "favor",
  "nope",
  "see_the_future/3x",
  "draw_from_bottom",
  "reverse",
  "alter_the_future/3x",
  "super_skip",
  "feral_cat",
  "targeted_attack",
  "blind",
  "copycat",
  "sushi_cat",
  "ninja_cat",
  "pirate_cat",
  "astronaut_cat",
  "cowboy_cat",
  "see_the_future/5x",
  "alter_the_future/5x",
];
const descriptions: Record<number, string> = {
  1: "Tự động dùng khi bạn rút trúng Mèo nổ.",
  2: "Kết thúc 1 lượt mà không rút bài.",
  3: "Kết thúc lượt. Người kế tiếp chơi 2 lượt.",
  4: "Xáo lại chồng rút.",
  5: "Đối thủ được chọn đưa bạn 1 lá.",
  6: "Chặn hành động hợp lệ hoặc một lá Nope.",
  7: "Xem riêng tối đa 3 lá trên cùng.",
  8: "Bốc 1 lá dưới cùng thay cho lá trên cùng và kết thúc 1 lượt.",
  10: "Xem và sắp xếp lại tối đa 3 lá trên cùng.",
  11: "Kết thúc tất cả lượt còn lại mà không bốc bài.",
  12: "Thay một Mèo Thường trong combo có ít nhất một Mèo Thường thật.",
  13: "Không bốc bài. Chọn một đối thủ chơi 2 lượt.",
  14: "Úp bài của một đối thủ trong lượt kế tiếp. Họ không thể đánh bài hay dùng Nope.",
  15: "Dùng hiệu ứng lá trên cùng chồng bỏ. Chọn lại mục tiêu nếu cần.",
  22: "Xem và sắp xếp lại tối đa 5 lá trên cùng.",
  21: "Xem riêng tối đa 5 lá trên cùng.",
  9: "Đảo chiều và kết thúc 1 lượt mà không rút bài.",
};
export function face(id: number) {
  const type = kind(id);
  return [
    paths[type],
    cards[type],
    normalCat(id) ? "Ghép 2 lá để lấy lá úp, 3 lá để gọi tên loại bài." : (descriptions[type] ?? ""),
  ] as const;
}
export const src = (id: number) => "/assets/cards/original/" + face(id)[0] + "/01.webp";
