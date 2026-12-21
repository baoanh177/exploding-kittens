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
      { type: "addBot" },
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

test("Bot tự bốc, đưa bài và đặt lại bom trong phòng thử", async () => {
  const client: Socket<Events, Requests> = io(`http://127.0.0.1:${process.env.ROOM_PORT || 3001}`, {
    transports: ["websocket"],
  });
  const send = (data: Command) => client.timeout(4000).emitWithAck("command", data);
  let state!: Snapshot;
  client.on("state", (s) => {
    state = s;
  });
  try {
    await send({
      type: "create",
      profile: { name: "Mèo", cat: "cam" },
      name: "Test bot",
      capacity: 2,
      access: "Công khai",
      password: "",
    });
    const ticket = state.ticket;
    expect(await send({ type: "addBot" })).toEqual({});
    expect((await send({ type: "addBot" })).error).toContain("đầy");
    const first = state.room.players[1];
    expect(first.bot).toBe(true);
    await send({ type: "kick", id: first.id });
    expect(state.ticket).toBe(ticket);
    await send({ type: "addBot" });
    const bot = state.room.players[1];
    expect(bot.ready).toBe(true);
    const custom = cards.map((_, i) => (i === 1 ? 4 : i === 5 ? 8 : 0));
    expect(await send({ type: "deck", deck: "Custom", custom })).toEqual({});
    expect(await send({ type: "start" })).toEqual({});
    expect((await send({ type: "addBot" })).error).toContain("đã bắt đầu");
    await expect.poll(() => state.game?.current).toBe(state.selfId);
    const { hand, turn, counts } = state.game!;
    expect(await send({ type: "favor", turn, card: hand[0], target: bot.id })).toEqual({});
    await expect.poll(() => state.game?.transfer?.from, { timeout: 9000 }).toBe(bot.id);
    expect(state.game!.counts[bot.id]).toBe(counts[bot.id] - 1);
    expect(state.game!.hand.length).toBe(hand.length);
    expect(await send({ type: "draw", turn })).toEqual({});
    if (state.game!.placing) expect(await send({ type: "place", turn, position: 0 })).toEqual({});
    await expect.poll(() => state.game!.current, { timeout: 4500 }).toBe(state.selfId);
    expect(state.game!.turn).not.toBe(turn);
  } finally {
    await send({ type: "leave" });
    client.disconnect();
  }
});

for (const [label, type] of [
  ["Bỏ lượt", 2],
  ["Super Skip", 11],
  ["Đảo chiều", 9],
  ["Tấn công", 3],
  ["Tấn công chỉ định", 13],
  ["Rút từ đáy", 8],
  ["Bịt mắt", 14],
  ["Sao chép", 15],
] as const)
  test(label + " online xử lý đúng lượt khi kết nối lại", async () => {
    const clients: Socket<Events, Requests>[] = Array.from({ length: 2 }, () =>
      io(`http://127.0.0.1:${process.env.ROOM_PORT || 3001}`, {
        transports: ["websocket"],
        forceNew: true,
      }),
    );
    const states: Snapshot[] = [];
    clients.forEach((client, i) => client.on("state", (s) => (states[i] = s)));
    const send = (i: number, data: Command) => clients[i].timeout(4000).emitWithAck("command", data);
    const profile = { name: "Mèo", cat: "cam" } as const;
    try {
      const host = await send(0, {
        type: "create",
        profile,
        name: "Thử Skip",
        capacity: 2,
        access: "Công khai",
        password: "",
      });
      const guest = await send(1, { type: "join", profile, code: host.code!, ticket: "" });
      await send(1, { type: "ready", ready: true });
      const custom: number[] = cards.map((_, i) => (i === 1 ? 2 : i === type ? 8 : 0));
      if (type === 15) {
        custom[15] = 1;
        custom[2] = 7;
      }
      expect(await send(0, { type: "deck", deck: "Custom", custom })).toEqual({});
      expect(await send(0, { type: "start" })).toEqual({});
      await expect.poll(() => states.filter((s) => s.game).length).toBe(2);
      const i = states.findIndex((s) => s.game!.current === s.selfId);
      const { hand, turn } = states[i].game!;
      const next = states[1 - i].selfId;
      if (type === 15) {
        const owner = states.findIndex((s) => s.game!.hand.some((id) => id % 32 === 15));
        const card = states[owner].game!.hand.find((id) => id % 32 === 15)!;
        const source = hand.find((id) => id % 32 === 2)!;
        expect(await send(i, { type: "skip", turn, card: source })).toEqual({});
        await expect.poll(() => states[1 - i].game!.current, { timeout: 8000 }).toBe(next);
        if (owner === i) {
          const other = states[1 - i].game!;
          expect(await send(1 - i, { type: "skip", turn: other.turn, card: other.hand[0] })).toEqual({});
          await expect.poll(() => states[i].game!.current, { timeout: 8000 }).toBe(states[i].selfId);
        }
        const game = states[owner].game!;
        expect(game.copySource).toBe(game.discard.at(-1));
        expect(
          await send(owner, { type: "copy", turn: game.turn, source: game.copySource!, card }),
        ).toEqual({});
        clients[owner].disconnect().connect();
        await send(owner, { type: "resume", code: host.code!, token: [host, guest][owner].token! });
        expect(states[owner].game!.skipCounter).toMatchObject({ copied: true, skip: "one" });
        await expect
          .poll(() => states[owner].game!.current, { timeout: 8000 })
          .toBe(states[1 - owner].selfId);
        expect(states[owner].game!.discard.at(-1)).toBe(card);
        expect(states[owner].game!.copySource).toBeUndefined();
        return;
      }
      if (type === 14) {
        const j = 1 - i;
        const saved = states[j].game!.hand;
        expect(await send(i, { type: "blind", target: next, card: hand[0], turn })).toEqual({});
        await expect.poll(() => states[i].game!.blinded, { timeout: 8000 }).toEqual([next]);
        expect(states[j].game!.hand).toEqual(saved);
        // Only a bomb remains. Both players can place it, including the blinded player.
        expect(await send(i, { type: "draw", turn })).toEqual({});
        expect(await send(i, { type: "place", turn, position: 0 })).toEqual({});
        await expect.poll(() => states[j].game!.hand).toEqual([]);
        clients[j].disconnect().connect();
        await send(j, { type: "resume", code: host.code!, token: [host, guest][j].token! });
        const locked = states[j].game!;
        expect(locked).toMatchObject({ hand: [], current: next, blinded: [next] });
        expect(locked.counts[next]).toBe(5);
        expect(
          (await send(j, { type: "blind", target: states[i].selfId, card: saved[0], turn: locked.turn }))
            .error,
        ).toBeTruthy();
        expect(await send(j, { type: "draw", turn: locked.turn })).toEqual({});
        expect(states[j].game!.placing).toBe(true);
        expect(states[j].game!.hand).toEqual([]);
        expect(await send(j, { type: "place", turn: locked.turn, position: 0 })).toEqual({});
        await expect.poll(() => states[j].game!.hand).toEqual(saved.slice(0, 4));
        expect(states[j].game!.blinded).toEqual([]);
        return;
      }
      const move: Command =
        type === 13
          ? { type: "targetedAttack", target: next, card: hand[0], turn }
          : type === 8
            ? { type: "drawBottom", card: hand[0], turn }
            : { type: type === 3 ? "attack" : type === 9 ? "reverse" : "skip", card: hand[0], turn };
      expect(await send(i, move)).toEqual({});
      const counter = states[i].game!.skipCounter!;
      expect(counter.skip).toBe(move.type === "skip" ? (type === 11 ? "all" : "one") : move.type);
      if (type === 13) expect(counter).toMatchObject({ target: next });
      clients[i].disconnect().connect();
      await send(i, { type: "resume", code: host.code!, token: [host, guest][i].token! });
      expect(states[i].game!.skipCounter).toEqual(counter);
      expect(states[i].game!.direction).toBe(1);
      if (type === 8) {
        // The only card left after dealing this Custom deck is a bomb.
        await expect.poll(() => states[i].game!.placing, { timeout: 8000 }).toBe(true);
        expect(states[i].game!.remaining).toBe(0);
        expect(states[1 - i].game!.placing).toBe(false);
        expect(await send(i, { type: "place", turn, position: 0 })).toEqual({});
      }
      await expect
        .poll(() => states.map((s) => s.game!.current), { timeout: 8000 })
        .toEqual([next, next]);
      for (const { game } of states) {
        expect(game!.direction).toBe(type === 9 ? -1 : 1);
        expect(game!.turnsLeft).toBe(type === 3 || type === 13 ? 2 : 1);
        expect(game!.remaining).toBe(1);
        expect(game!.counts[states[i].selfId]).toBe(type === 8 ? 3 : 4);
        expect(game!.counts[next]).toBe(5);
        expect(game!.discard).toEqual(type === 8 ? [hand[0], hand[4]] : [hand[0]]);
        expect(game!.turn).not.toBe(turn);
      }
    } finally {
      clients.forEach((c) => c.disconnect());
    }
  });
