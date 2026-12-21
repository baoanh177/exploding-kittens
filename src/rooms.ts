import type { MatchView, Move } from "./match";
export const cats = {
  cam: "Mèo cam",
  den: "Mèo đen",
  trang: "Mèo trắng",
  xanh: "Mèo xanh",
  "tam-the": "Mèo tam thể",
};
export type Cat = keyof typeof cats;
export type Profile = { name: string; cat: Cat };
export type Player = Profile & { id: string; ready: boolean; offlineUntil?: number; bot?: true };
export const access = ["Công khai", "Riêng tư"] as const;
export const decks = ["Classic", "Extended", "Custom"] as const;
export type Deck = (typeof decks)[number];
export type Room = {
  code: string;
  name: string;
  capacity: number;
  access: (typeof access)[number];
  deck: Deck;
  players: Player[];
  hostId?: string;
  playing?: boolean;
  custom?: number[];
};

export type Listing = Pick<Room, "code" | "name" | "capacity" | "deck" | "playing"> & {
  owner: Profile;
  count: number;
};
export type Command =
  | Move
  | {
      type: "create";
      profile: Profile;
      name: string;
      capacity: number;
      access: Room["access"];
      password: string;
    }
  | { type: "join"; profile: Profile; code: string; ticket: string; password?: string }
  | { type: "resume"; code: string; token: string }
  | { type: "profile"; profile: Profile }
  | { type: "ready"; ready: boolean }
  | { type: "chat"; text: string }
  | { type: "deck"; deck: Deck; custom?: number[] }
  | { type: "kick"; id: string }
  | { type: "addBot" }
  | { type: "start" | "rotate" | "leave" };
export type Result = {
  error?: string;
  code?: string;
  locked?: boolean;
  token?: string;
  expired?: boolean;
};
export type Snapshot = {
  testBots?: boolean;
  game?: MatchView;
  room: Room;
  ticket?: string;
  selfId: string;
  serverTime: number;
};
export interface Events {
  previewState: (snapshot: Snapshot) => void;
  rooms: (rooms: Listing[]) => void;
  state: (snapshot: Snapshot) => void;
  kicked: () => void;
  moved: () => void;
  message: (text: string) => void;
}
export interface Requests {
  preview: (data: Move | { type: "reset" }, reply: (result: Result) => void) => void;
  watch: (enabled: boolean) => void;
  command: (data: Command, reply: (result: Result) => void) => void;
}
export function status(room: Listing) {
  if (room.playing) return "Đang chơi";
  return room.count >= room.capacity ? "Đã đầy" : "Còn chỗ";
}
export const capacities = [2, 3, 4, 5, 6, 7, 8, 9, 10];
export const maxDeckSize = 200;

// Rows follow the same card order for presets, Custom and the room protocol.
export const cards = [
  "Mèo nổ",
  "Gỡ bom",
  "Bỏ lượt",
  "Tấn công",
  "Xáo bài",
  "Xin bài",
  "Vô hiệu hóa",
  "Xem trước 3x",
  "Rút từ đáy",
  "Đảo chiều",
  "Đổi thứ tự 3x",
  "Super Skip",
  "Mèo hoang",
  "Tấn công chỉ định",
  "Bịt mắt",
  "Sao chép",
  "Mèo Sushi",
  "Mèo Ninja",
  "Mèo Hải Tặc",
  "Mèo Phi Hành Gia",
  "Mèo Cao Bồi",
  "Xem trước 5x",
  "Đổi thứ tự 5x",
];
export function availableCard(index: number, n: number) {
  return n >= 6 || (cards[index] !== "Xem trước 5x" && cards[index] !== "Đổi thứ tự 5x");
}

const classic = [
  [1, 4, 4, 4, 4, 4, 5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 4, 4, 0, 0], // 2 người
  [2, 6, 4, 4, 4, 4, 5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 4, 4, 0, 0], // 3 người
  [3, 6, 4, 4, 4, 4, 5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 4, 4, 0, 0], // 4 người
  [4, 6, 4, 4, 4, 4, 5, 5, 0, 0, 0, 0, 0, 0, 0, 0, 4, 4, 4, 4, 4, 0, 0], // 5 người
  [5, 7, 5, 5, 5, 5, 6, 6, 0, 0, 0, 0, 0, 0, 0, 0, 5, 5, 5, 5, 5, 0, 0], // 6 người
  [6, 8, 5, 5, 5, 5, 7, 7, 0, 0, 0, 0, 0, 0, 0, 0, 6, 6, 6, 6, 6, 0, 0], // 7 người
  [7, 9, 7, 7, 7, 7, 8, 8, 0, 0, 0, 0, 0, 0, 0, 0, 6, 6, 6, 6, 6, 0, 0], // 8 người
  [8, 10, 7, 7, 7, 7, 9, 9, 0, 0, 0, 0, 0, 0, 0, 0, 7, 7, 7, 7, 7, 0, 0], // 9 người
  [9, 11, 8, 8, 8, 8, 10, 10, 0, 0, 0, 0, 0, 0, 0, 0, 8, 8, 8, 8, 8, 0, 0], // 10 người
];

const extended = [
  [1, 3, 2, 2, 2, 2, 3, 2, 1, 1, 1, 1, 2, 1, 1, 1, 2, 2, 2, 2, 2, 0, 0], // 2 người
  [2, 4, 3, 3, 2, 2, 4, 3, 2, 2, 2, 1, 2, 2, 1, 1, 3, 3, 3, 3, 3, 0, 0], // 3 người
  [3, 5, 4, 4, 3, 3, 5, 4, 3, 3, 3, 2, 3, 3, 2, 2, 3, 3, 3, 3, 3, 0, 0], // 4 người
  [4, 6, 4, 4, 4, 4, 6, 5, 4, 4, 3, 2, 4, 3, 2, 2, 4, 4, 4, 4, 4, 0, 0], // 5 người
  [5, 7, 5, 5, 5, 5, 7, 6, 5, 5, 4, 2, 5, 4, 2, 2, 5, 5, 5, 5, 5, 1, 1], // 6 người
  [6, 8, 5, 5, 5, 5, 8, 7, 6, 6, 4, 3, 6, 4, 3, 3, 6, 6, 6, 6, 6, 1, 1], // 7 người
  [7, 9, 7, 7, 7, 7, 10, 8, 6, 6, 5, 3, 6, 5, 3, 3, 6, 6, 6, 6, 6, 2, 2], // 8 người
  [8, 10, 7, 7, 7, 7, 10, 9, 7, 7, 5, 4, 7, 5, 4, 4, 7, 7, 7, 7, 7, 2, 2], // 9 người
  [9, 11, 8, 8, 8, 8, 10, 10, 8, 8, 6, 4, 8, 6, 4, 4, 8, 8, 8, 8, 8, 2, 2], // 10 người
];

export function preset(name: string, n: number) {
  if (!capacities.includes(n)) throw new RangeError("Số người chơi không hợp lệ");
  return [...(name === "Extended" ? extended : classic)[n - 2]];
}

export function deckInfo(room: Room) {
  const n = Math.max(2, room.players.length);
  const values =
    room.deck === "Custom" && room.custom ? [n - 1, ...room.custom.slice(1)] : preset(room.deck, n);
  const total = values.reduce((a, b) => a + b, 0);
  let error = "";
  if (total > maxDeckSize) error = `Bộ bài tối đa ${maxDeckSize} lá.`;
  else if (values.some((v, i) => v > 0 && !availableCard(i, n))) error = "Thẻ 5x cần ít nhất 6 người.";
  else if (values[1] < n) error = "Cần ít nhất " + n + " lá Gỡ bom.";
  else if (total - values[0] - values[1] < 4 * n)
    error = "Cần " + 4 * n + " lá ngoài Mèo nổ và Gỡ bom để chia.";
  return { values, n, total, error };
}
