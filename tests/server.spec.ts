import { test, expect } from "@playwright/test";
import { io, type Socket } from "socket.io-client";
import { cards, preset } from "../src/rooms";
import type { Command, Events, Requests, Snapshot, Listing } from "../src/rooms";

test("Server giới hạn chỗ, quyền điều khiển, kiểm tra bài và bảo vệ thông tin riêng", async () => {
  const clients: Socket<Events, Requests>[] = Array.from({ length: 6 }, () =>
    io(`http://127.0.0.1:${process.env.ROOM_PORT || 3001}`, { transports: ["websocket"] }),
  );
  const send = (i: number, data: Command) => clients[i].timeout(4000).emitWithAck("command", data);
  const profile = { name: "Mun", cat: "den" } as const;
  const create = {
    type: "create",
    profile,
    name: "Kín",
    capacity: 5,
    access: "Riêng tư",
    password: "pass123",
  } as const;
  let state: Snapshot | undefined;
  clients[1].on("state", (next) => {
    state = next;
  });
  try {
    const { code } = await send(0, create);
    expect(code).toBeTruthy();
    const list = await new Promise<Listing[]>((resolve) => {
      clients[5].once("rooms", resolve);
      clients[5].emit("watch", true);
    });
    expect(list.some((room) => room.code === code)).toBe(false);
    const join = { type: "join", profile, code: code!, ticket: "", password: create.password } as const;
    expect((await send(1, { ...join, password: undefined })).locked).toBe(true);
    for (let i = 1; i < 5; i++) expect(await send(i, join)).toMatchObject({ code });
    expect(state).toBeDefined();
    expect(state).not.toHaveProperty("ticket");
    expect(state).not.toHaveProperty("token");
    expect(state?.room).not.toHaveProperty("password");
    expect((await send(5, join)).error).toContain("đầy");
    expect((await send(5, { type: "chat", text: "hello" })).error).toBeTruthy();
    for (const request of [
      { type: "kick", id: state!.room.players[1].id },
      { type: "rotate" },
      { type: "deck", deck: "Extended" },
      { type: "start" },
    ] as const) {
      expect((await send(1, request)).error).toContain("quyền");
    }
    expect((await send(0, { type: "start" })).error).toContain("sẵn sàng");
    for (let i = 1; i < 5; i++) await send(i, { type: "ready", ready: true });
    expect((await send(0, { type: "deck", deck: "Custom", custom: [1] })).error).toBeTruthy();
    await send(0, { type: "deck", deck: "Custom", custom: Array(cards.length).fill(0) });
    expect((await send(0, { type: "start" })).error).toContain("Gỡ bom");
    await send(0, { type: "deck", deck: "Classic" });
    expect(await send(0, { type: "start" })).toEqual({});
    expect((await send(0, { type: "kick", id: state!.selfId })).error).toContain("đã bắt đầu");
    expect((await send(5, join)).error).toContain("đang chơi");
  } finally {
    clients.forEach((client) => client.disconnect());
  }
});
test("Server thu hồi phiên khi kick, chuyển chủ và xóa phòng sau 60 giây thực", async () => {
  test.setTimeout(80000);
  const [host, guest, spare, empty]: Socket<Events, Requests>[] = Array.from({ length: 4 }, () =>
    io(`http://127.0.0.1:${process.env.ROOM_PORT || 3001}`, { transports: ["websocket"] }),
  );
  const profile = { name: "Mít", cat: "cam" } as const;
  const create = {
    type: "create",
    profile,
    name: "Giữ chỗ",
    access: "Công khai",
    capacity: 3,
    password: "",
  } as const;
  const send = (socket: Socket<Events, Requests>, data: Command) =>
    socket.timeout(4000).emitWithAck("command", data);
  let state: Snapshot | undefined;
  guest.on("state", (next) => {
    state = next;
  });
  try {
    const { code, token } = await send(host, create);
    const other = await send(empty, create);
    const join = { type: "join", code: code!, profile, ticket: "" } as const;
    await send(guest, join);
    const kicked = await send(spare, join);
    await expect.poll(() => state?.room.players.length).toBe(3);
    await send(host, { type: "kick", id: state!.room.players[2].id });
    expect((await send(spare, { type: "resume", code: code!, token: kicked.token! })).expired).toBe(
      true,
    );
    const original = state!.room.hostId;
    empty.disconnect();
    host.disconnect();
    await expect.poll(() => state?.room.players[0].offlineUntil).toBeTruthy();
    expect(state!.room.hostId).toBe(original);
    await expect
      .poll(() => state?.room.hostId, { timeout: 66000, intervals: [59000, 250] })
      .toBe(state!.selfId);
    expect(state!.room.players).toHaveLength(1);
    expect((await send(spare, { type: "resume", code: code!, token: token! })).expired).toBe(true);
    const listings = () =>
      new Promise<Listing[]>((resolve) => {
        spare.once("rooms", resolve);
        spare.emit("watch", true);
      });
    await expect
      .poll(async () => (await listings()).some((item) => item.code === other.code))
      .toBe(false);
    expect((await send(spare, { ...join, code: other.code! })).error).toContain("Không tìm thấy");
  } finally {
    for (const client of [host, guest, spare, empty]) client.disconnect();
  }
});
test("Phòng 10 người giữ chỗ, chuyển chủ, từ chối người thứ 11 và bắt đầu", async () => {
  const clients: Socket<Events, Requests>[] = Array.from({ length: 11 }, () =>
    io(`http://127.0.0.1:${process.env.ROOM_PORT || 3001}`, { transports: ["websocket"] }),
  );
  const send = (i: number, data: Command) => clients[i].timeout(4000).emitWithAck("command", data);
  const profile = { name: "Mun", cat: "den" } as const;
  const create = {
    type: "create",
    profile,
    name: "Mười ghế",
    access: "Công khai",
    password: "",
    capacity: 10,
  } as const;
  let state: Snapshot | undefined;
  clients[1].on("state", (next) => {
    state = next;
  });
  try {
    expect((await send(0, { ...create, capacity: 11 })).error).toBeTruthy();
    const code = (await send(0, create)).code!;
    const join = { type: "join", profile, code, ticket: "" } as const;
    for (let i = 1; i <= 4; i++) await send(i, join);
    const six = { type: "deck", deck: "Custom", custom: preset("Extended", 6) } as const;
    expect((await send(0, six)).error).toBeTruthy();
    await send(5, join);
    expect(await send(0, six)).toEqual({});
    await send(5, { type: "leave" });
    await expect.poll(() => state?.room.custom?.slice(-2)).toEqual([0, 0]);
    for (let i = 5; i < 9; i++) expect((await send(i, join)).code).toBe(code);
    const { token } = await send(9, join);
    await expect.poll(() => state?.room.players.length).toBe(10);
    expect((await send(10, join)).error).toContain("đầy");
    const id = state!.room.players[9].id;
    clients[9].disconnect();
    await expect.poll(() => state?.room.players[9].offlineUntil).toBeTruthy();
    expect((await send(10, join)).error).toContain("đầy");
    clients[9].connect();
    expect((await send(9, { type: "resume", code, token: token! })).code).toBe(code);
    await expect.poll(() => state?.room.players[9].offlineUntil).toBeUndefined();
    expect(state!.room.players[9].id).toBe(id);
    await send(0, { type: "leave" });
    await expect.poll(() => state?.room.hostId).toBe(state!.selfId);
    await send(10, join);

    expect(await send(1, { type: "deck", deck: "Custom", custom: preset("Extended", 10) })).toEqual({});
    for (let i = 2; i <= 10; i++) await send(i, { type: "ready", ready: true });
    expect(await send(1, { type: "start" })).toEqual({});
    expect(state!.room.playing).toBe(true);
  } finally {
    clients.forEach((c) => c.disconnect());
  }
});
