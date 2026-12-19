import { expect, test } from "vitest";
import { cards, preset, deckInfo, type Room } from "../src/rooms";

test.each([
  [2, 1, 36, 26],
  [3, 1, 51, 36],
  [4, 2, 67, 47],
  [5, 2, 81, 56],
])("Super Skip và quy mô bộ bài cho %i người", (players, copies, total, remaining) => {
  const index = cards.indexOf("Super Skip");
  const extended = preset("Extended", players);
  expect(preset("Classic", players)[index]).toBe(0);
  expect(extended[index]).toBe(copies);
  expect(extended[cards.indexOf("Bỏ lượt")]).toBe(Math.min(players, 4));
  const size = extended.reduce((sum, value) => sum + value, 0);
  expect(size).toBe(total);
  expect(size - players * 5).toBe(remaining);
});
test.each([
  [2, 51, 36, 0],
  [3, 54, 51, 0],
  [4, 55, 67, 0],
  [5, 56, 81, 0],
  [6, 69, 101, 1],
  [7, 78, 116, 1],
  [8, 90, 133, 2],
  [9, 99, 147, 2],
  [10, 112, 164, 2],
])("Bộ bài và biến thể 5x cho %i người", (n, classic, extended, copies) => {
  for (const name of ["Classic", "Extended"] as const) {
    const values = preset(name, n);
    expect(values).toHaveLength(23);
    expect(values[0]).toBe(n - 1);
    expect(values[1]).toBeGreaterThanOrEqual(n);
    for (const type of ["Xem trước", "Đổi thứ tự"]) {
      expect(values[cards.indexOf(type + " 5x")]).toBe(name === "Classic" ? 0 : copies);
    }
    const room: Room = {
      code: "ABCDEF",
      name: "Test",
      capacity: 10,
      access: "Công khai",
      players: Array(n).fill({}),
      deck: name,
    };
    const info = deckInfo(room);
    expect(info.total).toBe(name === "Classic" ? classic : extended);
    expect(info.error).toBe("");
    expect(deckInfo({ ...room, deck: "Custom", custom: values })).toEqual(info);
  }
});
test("Custom cho phép 200 lá, chặn 201 lá và 5x dưới 6 người", () => {
  const custom = preset("Extended", 10);
  const room: Room = {
    code: "ABCDEF",
    name: "Test",
    capacity: 10,
    access: "Công khai",
    players: Array(10).fill({}),
    deck: "Custom",
    custom,
  };
  custom[1] += 36;
  expect(deckInfo(room).error).toBe("");
  custom[1]++;
  expect(deckInfo(room).error).toContain("200");
  expect(
    deckInfo({ ...room, players: room.players.slice(0, 5), custom: preset("Extended", 6) }).error,
  ).toContain("5x");
});
