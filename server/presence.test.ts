import { test, expect } from "vitest";
import { disconnect, reconcile, type Presence } from "./presence";

function room(): Presence {
  return {
    room: {
      name: "Hội mèo",
      code: "ABCDEF",
      capacity: 5,
      access: "Công khai",
      deck: "Classic",
      hostId: "a",
      players: ["a", "b", "c", "d"].map((id) => ({ id, name: id, cat: "cam", ready: id !== "a" })),
    },
  };
}
test("Q10–11 giữ chủ trước hạn, chuyển quyền đúng hạn và chỉ loại một lần", () => {
  const session = room();
  disconnect(session, "a", 0);
  disconnect(session, "b", 1000);
  expect(session.room.players[1].ready).toBe(false);
  expect(reconcile(session, 59999).expired).toEqual([]);
  expect(session.room.hostId).toBe("a");
  expect(reconcile(session, 60000).expired.map((p) => p.id)).toEqual(["a"]);
  expect(session.room.hostId).toBe("c");
  expect(reconcile(session, 60001).expired).toEqual([]);
  expect(reconcile(session, 61000).expired.map((p) => p.id)).toEqual(["b"]);
  expect(session.room.hostId).toBe("c");
});
test("Q17 kết nối giây 59 hủy hạn cũ, phòng trống lần sau đếm đủ 60 giây", () => {
  const session = room();
  session.room.players = session.room.players.slice(0, 1);
  disconnect(session, "a", 0);
  expect(reconcile(session, 0).next).toBe(60000);
  expect(reconcile(session, 59000).remove).toBe(false);
  delete session.room.players[0].offlineUntil;
  expect(reconcile(session, 59000).next).toBe(Infinity);
  expect(reconcile(session, 60000).remove).toBe(false);
  disconnect(session, "a", 62000);
  expect(reconcile(session, 62000).next).toBe(122000);
  expect(reconcile(session, 121999).remove).toBe(false);
  expect(reconcile(session, 122000).remove).toBe(true);
  expect(reconcile(session, 122001).remove).toBe(true);
});
test("Hạn xóa phòng tính từ người cuối cùng, độc lập với hạn chủ phòng", () => {
  const session = room();
  session.room.players = session.room.players.slice(0, 2);
  disconnect(session, "a", 0);
  reconcile(session, 0);
  disconnect(session, "b", 10000);
  reconcile(session, 10000);
  expect(reconcile(session, 60000).remove).toBe(false);
  expect(session.room.hostId).toBeUndefined();
  delete session.room.players[0].offlineUntil;
  reconcile(session, 65000);
  expect(session.room.hostId).toBe("b");
  expect(reconcile(session, 70000).remove).toBe(false);
});

test("Bot không làm chủ phòng hoặc giữ phòng trống tồn tại", () => {
  const session = room();
  session.room.players[1].bot = true;
  disconnect(session, "a", 0);
  reconcile(session, 60000);
  expect(session.room.hostId).toBe("c");
  disconnect(session, "c", 60001);
  disconnect(session, "d", 60001);
  reconcile(session, 60001);
  expect(reconcile(session, 120001).remove).toBe(true);
  expect(session.room.players).toHaveLength(0);
});
