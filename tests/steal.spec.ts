import { test, expect } from "@playwright/test";
import { io, type Socket } from "socket.io-client";
import { cards, type Events, type Requests, type Snapshot, type Result } from "../src/rooms";

for (const favor of [false, true])
  test(
    favor
      ? "Xin bài qua Socket.IO, chỉ người được chọn quyết định và giữ hạn sau tải lại"
      : "Ba người thật qua Socket.IO, tải lại lúc chọn và giấu lá với người thứ ba",
    async ({ browser }) => {
      const sockets: Socket<Events, Requests>[] = [];
      const states: Snapshot[] = [];
      const seats: Result[] = [];
      const pages = [await browser.newPage(), await browser.newPage()];
      try {
        for (let i = 0; i < 3; i++) {
          const client: Socket<Events, Requests> = io(
            "http://127.0.0.1:" + (process.env.ROOM_PORT || 3001),
            { transports: ["websocket"], forceNew: true },
          );
          sockets.push(client);
          client.on("state", (snapshot) => (states[i] = snapshot));
          const profile = { name: ["An", "Bình", "Chi"][i], cat: "cam" as const };
          seats.push(
            await client.emitWithAck(
              "command",
              i === 0
                ? {
                    type: "create",
                    profile,
                    name: "Thử combo",
                    capacity: 3,
                    access: "Công khai",
                    password: "",
                  }
                : { type: "join", profile, code: seats[0].code!, ticket: "" },
            ),
          );
          if (i) await client.emitWithAck("command", { type: "ready", ready: true });
        }
        const custom = cards.map((_, i) =>
          i === 1 ? 3 : i === (favor ? 5 : 16) ? 10 : i === 17 ? 2 : 0,
        );
        expect(
          await sockets[0].emitWithAck("command", { type: "deck", deck: "Custom", custom }),
        ).toEqual({});
        expect(await sockets[0].emitWithAck("command", { type: "start" })).toEqual({});
        await expect.poll(() => states.filter((s) => s.game).length).toBe(3);
        const actor = states.findIndex((s) => s.game!.current === s.selfId);
        const target = (actor + 1) % 3,
          spectator = (actor + 2) % 3;
        for (const [j, index] of [actor, target].entries()) {
          await pages[j].addInitScript(
            (seat) => sessionStorage.setItem("meo-seat", JSON.stringify(seat)),
            seats[index],
          );
          await pages[j].goto("/room/" + seats[index].code);
          await expect(pages[j].locator(".face")).toHaveCount(5);
        }
        const [page, other] = pages;
        await expect(page.locator(".myself .turn-ring")).toBeVisible();
        await expect(other.locator(".rivalline .turn-ring")).toBeVisible();
        await expect(other.locator(".myself .turn-ring")).toHaveCount(0);
        if (favor) {
          await page.locator('[data-type="favor"] .card-hit').first().click();
          await page.getByRole("button", { name: "ĐÁNH BÀI" }).click();
          await page
            .getByRole("button", { name: "Chọn " + states[actor].room.players[target].name })
            .click();
          const title = "Đưa 1 lá cho " + states[actor].room.players[actor].name;
          const modal = other.getByRole("dialog", { name: title });
          await expect(page.locator(".myself .turn-timer")).toHaveAttribute("data-paused", "true");
          const arc = ".turn-ring circle[stroke-dasharray]";
          const frozen = (await page.locator(arc).getAttribute("stroke-dasharray"))!;
          await expect(modal).toBeVisible({ timeout: 8500 });
          await expect(page.getByRole("dialog")).toHaveCount(0);
          await expect(page.locator(".draw")).toBeDisabled();
          const pending = states[spectator].game!.favor!;
          expect(pending.stage).toBe("give");
          await other.reload();
          await expect(modal).toBeVisible();
          await expect(other.locator(arc)).toHaveAttribute("stroke-dasharray", frozen);
          await expect(page.locator(arc)).toHaveAttribute("stroke-dasharray", frozen);
          expect(states[spectator].game!.favor).toEqual(pending);
          await modal.getByRole("button", { name: "Gỡ bom" }).click();
          await expect(page.locator(".favor-receipt")).toHaveText("Đã nhận Gỡ bom");
          await expect(other.locator(".favor-receipt")).toHaveText("Đã đưa Gỡ bom");
          await expect(page.locator('[data-type="defuse"]')).toHaveCount(2);
          await expect(other.locator('[data-type="defuse"]')).toHaveCount(0);
          expect(states[spectator].game!.transfer).toEqual({
            favor: true,
            request: pending.request,
            from: states[target].selfId,
            to: states[actor].selfId,
          });
          await expect(page.locator(".draw")).toBeEnabled();
          await expect(page.locator(".turn-timer")).not.toHaveAttribute("data-paused", "true");
          return;
        }
        const cats = page.locator('[data-type="sushi_cat"] .card-hit');
        await cats.nth(0).click();
        await cats.nth(1).click();
        await page.getByRole("button", { name: "COMBO 2" }).click();
        await expect(page.locator(".target-overlay")).toBeVisible();
        await expect(other.locator(".target-overlay")).toHaveCount(0);
        const name = states[actor].room.players[target].name;
        await page.getByRole("button", { name: "Chọn " + name }).click();
        await expect(page.locator(".pick-card")).toHaveCount(5);
        await expect(other.locator(".pick-card")).toHaveCount(0);
        const pending = states[spectator].game!.steal!;
        expect(pending.options).toBeUndefined();
        await page.reload();
        await expect(page.locator(".pick-card")).toHaveCount(5);
        expect(states[spectator].game!.steal).toEqual(pending);
        await page.locator(".pick-card .card-hit").first().click();
        await expect(other.locator("img.played-flight[src*=back]")).toHaveCount(1);
        await expect(other.locator(".face")).toHaveCount(4);
        await expect(page.locator(".pick-front")).toHaveCount(1);
        await expect(page.locator(".pick-card")).toHaveCount(0);
        await expect(page.locator(".face")).toHaveCount(4);
        expect(states[spectator].game!.transfer).toEqual({
          request: pending.request,
          from: states[target].selfId,
          to: states[actor].selfId,
        });
      } finally {
        for (const s of sockets) s.disconnect();
        for (const p of pages) await p.close();
      }
    },
  );
for (const variant of ["Mèo Sushi", "Mèo hoang", "Tấn công"])
  test("Combo 3 " + variant + " trong phòng Custom giữ hạn chót khi kết nối lại", async () => {
    const feral = variant === "Mèo hoang";
    const base = variant === "Tấn công" ? 3 : 16;
    const clients: Socket<Events, Requests>[] = Array.from({ length: 2 }, () =>
      io("http://127.0.0.1:" + (process.env.ROOM_PORT || 3001), {
        transports: ["websocket"],
        forceNew: true,
      }),
    );
    const states: Snapshot[] = [];
    clients.forEach((client, index) => client.on("state", (state) => (states[index] = state)));
    const profile = { name: "Mèo", cat: "cam" } as const;
    try {
      const host = await clients[0].emitWithAck("command", {
        type: "create",
        name: "Combo 3",
        profile,
        capacity: 2,
        access: "Công khai",
        password: "",
      });
      const guest = await clients[1].emitWithAck("command", {
        type: "join",
        profile,
        code: host.code!,
        ticket: "",
      });
      await clients[1].emitWithAck("command", { type: "ready", ready: true });
      const custom = cards.map((_, i) =>
        i === 1 ? 2 : i === base ? (feral ? 7 : 8) : feral && i === 12 ? 1 : 0,
      );
      await clients[0].emitWithAck("command", { type: "deck", deck: "Custom", custom });
      expect(await clients[0].emitWithAck("command", { type: "start" })).toEqual({});
      await expect.poll(() => states.filter((s) => s.game).length).toBe(2);
      const first = states.findIndex((s) => s.selfId === s.game!.current);
      const i = feral ? states.findIndex((s) => s.game!.hand.some((id) => id % 32 === 12)) : first;
      if (i !== first) {
        const turn = states[first].game!.turn;
        await clients[first].emitWithAck("command", { type: "draw", turn });
        await clients[first].emitWithAck("command", { type: "place", turn, position: 0 });
        await expect.poll(() => states[i].game!.current).toBe(states[i].selfId);
      }
      const player = clients[i],
        other = 1 - i;
      const [a, b, c] = [...states[i].game!.hand].sort(
        (x, y) => Number(y % 32 === 12) - Number(x % 32 === 12),
      );
      if (feral) expect(a % 32).toBe(12);
      expect(await player.emitWithAck("command", { type: "triple", cards: [a, b, c] })).toEqual({});
      const request = states[i].game!.steal!.request;
      expect(
        await player.emitWithAck("command", { type: "target", request, player: states[other].selfId }),
      ).toEqual({});
      const pending = states[i].game!.steal!;
      expect(pending.types).toEqual(feral ? [1, 12, 16] : [1, base]);
      expect(states[i].game!.skipCounter).toBeUndefined();
      player.disconnect().connect();
      await player.emitWithAck("command", {
        type: "resume",
        code: host.code!,
        token: [host, guest][i].token!,
      });
      expect(states[i].game!.steal).toEqual(pending);
      expect(
        await player.emitWithAck("command", { type: "nameCard", request, kind: feral ? 16 : 1 }),
      ).toEqual({});
      await expect.poll(() => states[other].game!.hand.length).toBe(i === first ? 4 : 3);
      expect(states[other].game!.transfer?.card).toBeUndefined();
      expect(states[i].game!.hand).toHaveLength(3);
      expect(states[i].game!.discard.slice(-3)).toEqual([a, b, c]);
      expect(states[i].game!.current).toBe(states[i].selfId);
      expect(states[i].game!.turnsLeft).toBe(1);
    } finally {
      clients.forEach((c) => c.disconnect());
    }
  });
test("Combo 5 online lấy lại Gỡ bom cũ sau reconnect", async () => {
  const clients: Socket<Events, Requests>[] = Array.from({ length: 2 }, () =>
    io("http://127.0.0.1:" + (process.env.ROOM_PORT || 3001), {
      transports: ["websocket"],
      forceNew: true,
    }),
  );
  const states: Snapshot[] = [];
  clients.forEach((client, index) => client.on("state", (state) => (states[index] = state)));
  const profile = { name: "Mèo", cat: "den" } as const;
  try {
    const host = await clients[0].emitWithAck("command", {
      type: "create",
      name: "Combo 5",
      profile,
      capacity: 2,
      access: "Công khai",
      password: "",
    });
    const guest = await clients[1].emitWithAck("command", {
      type: "join",
      profile,
      code: host.code!,
      ticket: "",
    });
    await clients[1].emitWithAck("command", { type: "ready", ready: true });
    // Eight distinct non-bomb actions, two defuses and one bomb left to draw.
    const custom = cards.map((_, i) =>
      i === 1 ? 2 : (i >= 2 && i <= 7) || i === 16 || i === 17 ? 1 : 0,
    );
    await clients[0].emitWithAck("command", { type: "deck", deck: "Custom", custom });
    expect(await clients[0].emitWithAck("command", { type: "start" })).toEqual({});
    await expect.poll(() => states.filter((s) => s.game).length).toBe(2);
    const first = states.findIndex((s) => s.selfId === s.game!.current),
      i = 1 - first;
    const start = states[first].game!;
    expect(
      (
        await clients[first].emitWithAck("command", {
          type: "five",
          turn: start.turn,
          cards: start.hand,
        })
      ).error,
    ).toBeTruthy();
    expect(await clients[first].emitWithAck("command", { type: "draw", turn: start.turn })).toEqual({});
    expect(
      await clients[first].emitWithAck("command", { type: "place", turn: start.turn, position: 0 }),
    ).toEqual({});
    await expect.poll(() => states[i].game!.current).toBe(states[i].selfId);
    const game = states[i].game!;
    const old = game.discard[0];
    expect(
      await clients[i].emitWithAck("command", { type: "five", turn: game.turn, cards: game.hand }),
    ).toEqual({});
    const pending = states[i].game!.steal!;
    expect(pending.discardChoices).toEqual([old]);
    clients[i].disconnect().connect();
    await clients[i].emitWithAck("command", {
      type: "resume",
      code: host.code!,
      token: [host, guest][i].token!,
    });
    expect(states[i].game!.steal).toEqual(pending);
    const choice = { type: "reclaim", request: pending.request, card: old } as const;
    expect(
      (await clients[i].emitWithAck("command", { ...choice, card: game.hand[4] })).error,
    ).toBeTruthy();
    expect(await clients[i].emitWithAck("command", choice)).toEqual({});
    expect((await clients[i].emitWithAck("command", choice)).error).toBeTruthy();
    expect(states[i].game!.hand).toEqual([old]);
    await expect.poll(() => states[first].game!.discard).toEqual(game.hand);
    expect(states[first].game!.counts[states[i].selfId]).toBe(1);
  } finally {
    clients.forEach((c) => c.disconnect());
  }
});

for (const alter of [false, true])
  test(
    (alter ? "Đổi thứ tự" : "Xem tương lai") +
      " chỉ gửi kết quả cho người đánh và khôi phục sau reconnect",
    async () => {
      const clients: Socket<Events, Requests>[] = Array.from({ length: 2 }, () =>
        io("http://127.0.0.1:" + (process.env.ROOM_PORT || 3001), {
          transports: ["websocket"],
          forceNew: true,
        }),
      );
      const states: Snapshot[] = [];
      clients.forEach((client, i) => client.on("state", (state) => (states[i] = state)));
      const profile = { name: "Mèo", cat: "cam" } as const;
      try {
        const host = await clients[0].emitWithAck("command", {
          type: "create",
          name: "Xem trước",
          profile,
          capacity: 2,
          access: "Công khai",
          password: "",
        });
        const guest = await clients[1].emitWithAck("command", {
          type: "join",
          profile,
          code: host.code!,
          ticket: "",
        });
        await clients[1].emitWithAck("command", { type: "ready", ready: true });
        const custom = cards.map((_, i) =>
          i === 1 ? 2 : i === (alter ? 10 : 7) ? (alter ? 10 : 8) : 0,
        );
        await clients[0].emitWithAck("command", { type: "deck", deck: "Custom", custom });
        expect(await clients[0].emitWithAck("command", { type: "start" })).toEqual({});
        await expect.poll(() => states.filter((s) => s.game).length).toBe(2);
        const i = states.findIndex((s) => s.selfId === s.game!.current);
        const player = clients[i];
        const { turn, hand } = states[i].game!;
        expect(await player.emitWithAck("command", { type: "future", card: hand[0], turn })).toEqual({});
        expect(states[i].game!.future).toBeUndefined();
        await expect
          .poll(() => states[i].game!.future?.types.length, { timeout: 8000 })
          .toBe(alter ? 3 : 1);
        await expect.poll(() => states[1 - i].game!.futureCounter).toBeUndefined();
        expect(states[1 - i].game!.future).toBeUndefined();
        const result = states[i].game!.future!;
        player.disconnect().connect();
        await player.emitWithAck("command", {
          type: "resume",
          code: host.code!,
          token: [host, guest][i].token!,
        });
        expect(states[i].game!.future).toEqual(result);
        const order = alter ? [0, 1, 2].sort((a, b) => result.types[a] - result.types[b]) : undefined;
        expect(
          await player.emitWithAck("command", { type: "closeFuture", request: result.request, order }),
        ).toEqual({});
        expect(await player.emitWithAck("command", { type: "draw", turn })).toEqual({});
        expect(states[i].game!.placing).toBe(true);
      } finally {
        clients.forEach((c) => c.disconnect());
      }
    },
  );

test("Xáo bài online đồng bộ phản đòn, giữ lượt khi kết nối lại và không lộ chồng rút", async () => {
  const clients: Socket<Events, Requests>[] = Array.from({ length: 2 }, () =>
    io("http://127.0.0.1:" + (process.env.ROOM_PORT || 3001), {
      transports: ["websocket"],
      forceNew: true,
    }),
  );
  const states: Snapshot[] = [];
  clients.forEach((client, i) => client.on("state", (state) => (states[i] = state)));
  const profile = { name: "Mèo", cat: "cam" } as const;
  try {
    const host = await clients[0].emitWithAck("command", {
      type: "create",
      name: "Xáo bài",
      profile,
      capacity: 2,
      access: "Công khai",
      password: "",
    });
    const guest = await clients[1].emitWithAck("command", {
      type: "join",
      profile,
      code: host.code!,
      ticket: "",
    });
    await clients[1].emitWithAck("command", { type: "ready", ready: true });
    const custom = cards.map((_, i) => (i === 1 ? 2 : i === 4 ? 10 : 0));
    expect(await clients[0].emitWithAck("command", { type: "deck", deck: "Custom", custom })).toEqual(
      {},
    );
    expect(await clients[0].emitWithAck("command", { type: "start" })).toEqual({});
    await expect.poll(() => states.filter((s) => s.game).length).toBe(2);
    const i = states.findIndex((s) => s.selfId === s.game!.current);
    const player = clients[i];
    const { turn, hand, remaining } = states[i].game!;
    expect(await player.emitWithAck("command", { type: "shuffle", card: hand[0], turn })).toEqual({});
    const counter = states[i].game!.shuffleCounter!;
    await expect.poll(() => states[1 - i].game!.shuffleCounter).toEqual(counter);
    player.disconnect().connect();
    await player.emitWithAck("command", {
      type: "resume",
      code: host.code!,
      token: [host, guest][i].token!,
    });
    expect(states[i].game!.shuffleCounter).toEqual(counter);
    await expect
      .poll(() => states.map((s) => s.game!.shuffleId), { timeout: 8000 })
      .toEqual([counter.request, counter.request]);
    for (const { game } of states) {
      expect(game).not.toHaveProperty("deck");
      expect(game!.remaining).toBe(remaining);
      expect(game!.turn).toBe(turn);
      expect(game!.current).toBe(states[i].selfId);
      expect(game!.discard).toEqual([hand[0]]);
    }
    expect(await player.emitWithAck("command", { type: "draw", turn })).toEqual({});
  } finally {
    clients.forEach((c) => c.disconnect());
  }
});
