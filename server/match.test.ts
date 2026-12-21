import { describe, it, expect } from "vitest";
import { Match } from "./match";
import { botAction } from "./testBots";
import { kind } from "../src/match";
import { cards, type Room } from "../src/rooms";

function setup() {
  const room: Room = {
    code: "ABC123",
    capacity: 3,
    access: "Công khai",
    name: "Test",
    deck: "Custom",
    custom: cards.map((_, i) => (i === 1 ? 3 : i === 16 ? 10 : i === 17 ? 2 : 0)),
    players: ["a", "b", "c"].map((id) => ({ id, cat: "cam", name: id, ready: true })),
  };
  const match = new Match(room, 0);
  const actor = match.current;
  const [target, observer] = match.targets();
  const pair: [number, number] = [16, 48];
  match.hands.set(actor, [...pair, 1]);
  return { match, room, actor, target, observer, pair };
}
it("Bot bốc Mèo nổ, tự dùng Gỡ bom và đặt lại trước khi trả lượt", () => {
  const { room, match, actor } = setup();
  room.players.find((p) => p.id === actor)!.bot = true;
  match.deck = [0, 36, 70];
  const draw = botAction(room, match)!;
  expect(draw.move.type).toBe("draw");
  expect(match.move(draw.id, draw.move, 900)).toEqual({});
  expect(match.view(actor).turnClock).toEqual({ pausedMs: 29100 });
  expect(match.view(actor).deadline).toBe(15900);
  const place = botAction(room, match)!;
  expect(place.move.type).toBe("place");
  expect(place.key).not.toBe(draw.key);
  expect(match.move(place.id, place.move, 1800)).toEqual({});
  expect(match.deck.filter((c) => c !== 0)).toEqual([36, 70]);
  expect(match.deck).toContain(0);
  expect(match.current).not.toBe(actor);
  expect(botAction(room, match)).toBeUndefined();
});
function open() {
  const state = setup();
  const { match, actor, target, pair } = state;
  expect(match.move(actor, { type: "pair", cards: pair }, 10)).toEqual({});
  const request = match.steal!.request;
  expect(match.move(actor, { type: "target", request, player: target }, 20)).toEqual({});
  return { ...state, request };
}
describe("Combo mèo thường", () => {
  it("Chia kín, kiểm tra lượt, loại, số lá và mục tiêu", () => {
    const { match, actor, target, pair, observer } = setup();
    expect(match.view(target).hand).toHaveLength(5);
    expect(match.view(target).hand.filter((c) => kind(c) === 1)).toHaveLength(1);
    expect(match.move(target, { type: "pair", cards: pair }, 1).error).toBeTruthy();
    for (const bad of [
      [16, 16],
      [16, 1],
      [16, 80],
    ] as [number, number][])
      expect(match.move(actor, { type: "pair", cards: bad }, 2).error).toBeTruthy();
    match.hands.set(observer, []);
    match.move(actor, { type: "pair", cards: pair }, 3);
    for (const player of [actor, observer, "missing"])
      expect(
        match.move(actor, { type: "target", request: match.steal!.request, player }, 4).error,
      ).toBeTruthy();
    expect(match.discard).toHaveLength(0);
  });
  it("Mã ẩn danh riêng, từ chối chọn sai và gửi trùng", () => {
    const { match, actor, target, observer, request } = open();
    const before = match.view(target).hand;
    const options = match.view(actor).steal!.options!;
    expect(new Set(options).size).toBe(5);
    expect(options.every((id) => typeof id === "string" && id.length === 36)).toBe(true);
    expect(match.view(observer).steal?.options).toBeUndefined();
    expect(match.view(target).steal?.options).toBeUndefined();
    const move = { type: "pick", request, option: options[0] } as const;
    expect(match.move(observer, move, 30).error).toBeTruthy();
    expect(match.move(actor, { ...move, option: "bad" }, 30).error).toBeTruthy();
    expect(match.move(actor, { ...move, request: "stale" }, 30).error).toBeTruthy();
    expect(match.move(actor, move, 31)).toEqual({});
    expect(match.move(actor, move, 32).error).toBeTruthy();
    const card = match.view(actor).transfer!.card!;
    expect(before).toContain(card);
    expect(match.view(target).hand).not.toContain(card);
    expect(match.view(actor).hand).toContain(card);
    for (const id of [target, observer])
      expect(match.view(id).transfer).toEqual({ request, from: target, to: actor });
    expect(match.view(observer).counts).toEqual({ [actor]: 2, [target]: 4, [observer]: 5 });
    expect(match.discard).toHaveLength(2);
  });
  it("Giữ mã khi mất mạng, tự lấy đúng một lá sau 10 giây", () => {
    const { match, room, actor, request } = open();
    const choices = match.view(actor).steal;
    room.players.find((p) => p.id === actor)!.offlineUntil = 60000;
    match.sync(room, 5000);
    expect(match.view(actor).steal).toEqual(choices);
    expect(match.next).toBe(10020);
    expect(
      match.move(actor, { type: "pick", request, option: choices!.options![0] }, 10020).error,
    ).toBeTruthy();
    match.sync(room, 10020);
    match.sync(room, 10021);
    expect(match.view(actor).hand).toHaveLength(2);
    expect(match.view(actor).steal).toBeUndefined();
    expect(match.next).toBe(40000);
  });
  it("Khóa bài của người đã rời trận", () => {
    const { match, room, actor, target } = open();
    room.players = room.players.filter((p) => p.id !== target);
    match.sync(room, 45);
    expect(match.view(actor).steal).toBeUndefined();
    expect(match.targets()).not.toContain(target);
    expect(match.hands.get(target)).toHaveLength(5);
  });
});
function openTriple() {
  const state = setup();
  const { actor, target, match } = state;
  match.hands.set(actor, [16, 48, 80, 17]);
  match.hands.set(target, [1, 33, 112]);
  expect(match.move(actor, { type: "triple", cards: [16, 48, 48] }, 1).error).toBeTruthy();
  expect(match.move(actor, { type: "triple", cards: [16, 48, 17] }, 2).error).toBeTruthy();
  expect(match.move(actor, { type: "triple", cards: [16, 48, 80] }, 3)).toEqual({});
  const request = match.steal!.request;
  expect(match.move(actor, { type: "target", request, player: target }, 10)).toEqual({});
  return { ...state, request };
}
describe("Combo 3 mèo thường", () => {
  it("Chỉ đưa danh mục bộ bài, kiểm tra yêu cầu và chuyển đúng một lá", () => {
    const { match, actor, target, observer, request } = openTriple();
    expect(match.view(actor).steal?.types).toEqual([1, 16, 17]);
    expect(match.view(actor).steal?.options).toBeUndefined();
    expect(match.view(observer).steal?.types).toBeUndefined();
    const move = { type: "nameCard", kind: 1, request } as const;
    expect(match.move(actor, { type: "pick", option: "1", request }, 20).error).toBeTruthy();
    expect(match.move(target, move, 20).error).toBeTruthy();
    expect(match.move(actor, { ...move, kind: 3 }, 20).error).toBeTruthy();
    expect(match.move(actor, { ...move, request: "stale" }, 20).error).toBeTruthy();
    expect(match.move(actor, move, 20)).toEqual({});
    expect(match.move(actor, move, 21).error).toBeTruthy();
    expect(match.view(actor).hand).toEqual([17, 1]);
    expect(match.view(target).hand).toEqual([33, 112]);
    expect(match.view(observer).transfer).toEqual({ request, to: actor, from: target });
    expect(match.discard).toEqual([16, 48, 80]);
  });
  for (const timeout of [false, true]) {
    it(
      timeout ? "Hết 10 giây mất ba lá, không tự chọn" : "Gọi sai mất ba lá và không lộ tay đối thủ",
      () => {
        const { match, room, actor, target, observer, request } = openTriple();
        if (timeout) {
          match.sync(room, 10009);
          expect(match.view(actor).steal?.request).toBe(request);
          match.sync(room, 10010);
        } else expect(match.move(actor, { type: "nameCard", kind: 17, request }, 400)).toEqual({});
        expect(match.view(actor).miss?.request).toBe(request);
        expect(match.view(actor).miss?.kind).toBe(timeout ? undefined : 17);
        expect(match.view(observer).miss).toBeUndefined();
        expect(match.view(actor).transfer).toBeUndefined();
        expect(match.view(actor).hand).toEqual([17]);
        expect(match.view(target).hand).toEqual([1, 33, 112]);
        expect(match.discard).toEqual([16, 48, 80]);
        expect(match.move(actor, { type: "nameCard", kind: 1, request }, 10011).error).toBeTruthy();
      },
    );
  }
});
describe("Combo lá chức năng", () => {
  for (const size of [2, 3]) {
    it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 21, 22])(
      "Bộ " + size + " lá loại %i chỉ áp dụng hiệu ứng combo",
      (type) => {
        const { match, actor, target, observer } = setup();
        const a = type,
          b = type + 32,
          c = type + 64;
        const spent = size === 2 ? [a, b] : [a, b, c];
        match.hands.set(actor, [...spent, 16]);
        match.hands.set(target, [97]);
        match.discard = [105];
        match.deck = [35, 36, 0];
        const turn = match.turn;
        expect(
          size === 2
            ? match.move(actor, { type: "pair", cards: [a, b] }, 100)
            : match.move(actor, { type: "triple", cards: [a, b, c] }, 100),
        ).toEqual({});
        const request = match.view(actor).steal!.request;
        expect(match.move(actor, { type: "target", request, player: target }, 200)).toEqual({});
        const view = match.view(actor);
        expect(view.discard).toEqual([105, ...spent]);
        expect(view.hand).toEqual([16]);
        expect(view.copySource).toBeUndefined();
        expect(
          view.favor ??
            view.skipCounter ??
            view.shuffleCounter ??
            view.blindCounter ??
            view.futureCounter,
        ).toBeUndefined();
        match.hands.set(observer, [102]);
        expect(match.move(observer, { type: "nope", request, card: 102 }, 300).error).toBeTruthy();
        const result =
          size === 2
            ? match.move(actor, { type: "pick", request, option: view.steal!.options![0] }, 400)
            : match.move(actor, { type: "nameCard", request, kind: 1 }, 400);
        expect(result).toEqual({});
        expect(match.view(actor)).toMatchObject({
          hand: [16, 97],
          current: actor,
          turn,
          turnsLeft: 1,
          direction: 1,
          blinded: [],
        });
        expect(match.deck).toEqual([35, 36, 0]);
      },
    );
  }
  it("Từ chối bom, Mèo hoang thay lá chức năng, trùng ID và trộn biến thể", () => {
    const { match, actor } = setup();
    match.hands.set(actor, [0, 32, 7, 39, 21, 10, 22, 12]);
    const before = match.view(actor);
    for (const cards of [
      [0, 32],
      [7, 7],
      [7, 21],
      [10, 22],
      [7, 12],
      [7, 71],
    ] as [number, number][])
      expect(match.move(actor, { type: "pair", cards }, 100).error).toBeTruthy();
    expect(match.move(actor, { type: "triple", cards: [7, 39, 21] }, 100).error).toBeTruthy();
    expect(match.view(actor)).toEqual(before);
  });
});

describe("Mèo hoang", () => {
  it.each([
    [12, 16],
    [16, 12],
    [12, 20],
    [12, 16, 48],
    [16, 12, 48],
    [16, 48, 12],
    [12, 44, 16],
  ])("Ghép đúng loại và bỏ đúng lá thật khi chọn mục tiêu %i %i %i", (...ids) => {
    const { match, actor, target } = setup();
    match.hands.set(actor, [...ids, 1]);
    const [a, b, c] = ids;
    expect(
      match.move(
        actor,
        c === undefined ? { type: "pair", cards: [a, b] } : { type: "triple", cards: [a, b, c] },
        100,
      ),
    ).toEqual({});
    const request = match.view(actor).steal!.request;
    expect(match.move(actor, { type: "target", request, player: target }, 200)).toEqual({});
    expect(match.view(actor).hand).toEqual([1]);
    expect(match.discard).toEqual(ids);
    expect(match.view(actor).copySource).toBeUndefined();
    expect(match.view(actor).steal!.options !== undefined).toBe(ids.length === 2);
  });
  it("Từ chối đánh lẻ, chỉ Mèo hoang, khác mẫu, lá chức năng, lá trùng và lá không sở hữu", () => {
    const { match, actor } = setup();
    match.hands.set(actor, [12, 44, 76, 16, 17, 3]);
    const before = match.view(actor);
    expect(match.move(actor, { type: "play", card: 12 }, 10).error).toBeTruthy();
    for (const cards of [
      [12, 44],
      [12, 3],
      [16, 108],
    ] as [number, number][])
      expect(match.move(actor, { type: "pair", cards }, 10).error).toBeTruthy();
    for (const cards of [
      [12, 44, 76],
      [12, 16, 17],
      [16, 12, 12],
      [16, 12, 3],
    ] as [number, number, number][])
      expect(match.move(actor, { type: "triple", cards }, 10).error).toBeTruthy();
    expect(match.view(actor)).toEqual(before);
  });
  it("Combo 5 cần một Mèo Thường và 5 loại khác nhau", () => {
    const { match, actor } = setup();
    match.hands.set(actor, [12, 44, 16, 1, 2, 3, 4]);
    match.discard = [7];
    const play = (cards: number[]) => match.move(actor, { type: "five", cards, turn: match.turn }, 10);
    expect(play([12, 44, 16, 1, 2]).error).toBeTruthy();
    expect(play([12, 1, 2, 3, 4]).error).toBeTruthy();
    expect(play([12, 16, 1, 2, 3])).toEqual({});
    expect(match.view(actor).steal!.discardChoices).toEqual([7]);
  });
});
describe("Combo 5 lá khác loại", () => {
  function five() {
    const state = setup();
    const { match, actor } = state;
    const combo = [1, 3, 16, 7, 21];
    match.hands.set(actor, [...combo, 4, 33, 12]);
    match.discard = [0, 65, 32, 97, 2];
    return { ...state, move: { type: "five", cards: combo, turn: match.turn } as const };
  }
  it("Chỉ cho lấy một bản cũ, giữ đúng thứ tự và không kích hoạt hiệu ứng", () => {
    const { match, room, actor, observer, move } = five();
    const deck = [...match.deck];
    expect(match.move(actor, move, 100)).toEqual({});
    const pending = match.view(actor).steal!;
    expect(pending.discardChoices).toEqual([2, 97, 65]);
    expect(match.view(observer).steal?.discardChoices).toBeUndefined();
    match.sync(room, 3000);
    expect(match.view(actor).steal).toEqual(pending);
    const take = { type: "reclaim", request: pending.request, card: 65 } as const;
    for (const card of [0, 32, ...move.cards, 123456])
      expect(match.move(actor, { ...take, card }, 3001).error).toBeTruthy();
    expect(match.move(actor, { ...take, request: "stale" }, 3002).error).toBeTruthy();
    expect(match.move(observer, take, 3002).error).toBeTruthy();
    expect(
      match.move(actor, { type: "target", request: take.request, player: observer }, 3002).error,
    ).toBeTruthy();
    expect(match.move(actor, take, 3003)).toEqual({});
    expect(match.move(actor, take, 3004).error).toBeTruthy();
    expect(match.discard).toEqual([0, 32, 97, 2, ...move.cards]);
    expect(match.view(actor).hand).toEqual([4, 33, 12, 65]);
    expect(match.view(observer).counts[actor]).toBe(4);
    expect(match.current).toBe(actor);
    expect(match.deck).toEqual(deck);
  });
  it("Không cần đối thủ có bài và không cho gửi lại sau khi hoàn tất", () => {
    const { match, actor, move, room } = five();
    for (const id of match.targets()) match.hands.set(id, []);
    match.discard = [0, 65];
    match.hands.set(actor, [...move.cards]);
    expect(match.move(actor, move, 100)).toEqual({});
    const pending = match.view(actor).steal!;
    expect(pending.discardChoices).toEqual([65]);
    room.players.find((p) => p.id === actor)!.offlineUntil = 60100;
    match.sync(room, 5100);
    expect(match.view(actor).steal).toEqual(pending);
    expect(match.move(actor, { type: "reclaim", request: pending.request, card: 65 }, 5200)).toEqual({});
    expect(match.view(actor).hand).toEqual([65]);
    expect(match.move(actor, move, 5201).error).toBeTruthy();
  });
  it("Hết 10 giây chỉ tự lấy một lá hợp lệ, kể cả khi đang mất kết nối", () => {
    const { match, actor, room, move } = five();
    match.move(actor, move, 100);
    const pending = match.view(actor).steal!;
    room.players.find((p) => p.id === actor)!.offlineUntil = 60100;
    match.sync(room, 10099);
    expect(match.view(actor).steal).toEqual(pending);
    match.sync(room, 10100);
    match.sync(room, 10101);
    const view = match.view(actor);
    expect(view.steal).toBeUndefined();
    expect(view.hand).toHaveLength(4);
    expect(pending.discardChoices).toContain(view.hand.at(-1));
    expect(view.discard).not.toContain(view.hand.at(-1));
    expect(view.discard.slice(-5)).toEqual(move.cards);
    expect(view.deadline).toBe(40000);
    expect(
      match.move(actor, { type: "reclaim", request: pending.request, card: 65 }, 10102).error,
    ).toBeTruthy();
  });
  it("Chặn sai lượt, sai loại, lá trùng, thiếu lá và chồng bỏ không có lá hợp lệ", () => {
    const { match, actor, move, observer } = five();
    const before = match.view(actor);
    expect(match.move(observer, move, 10).error).toBeTruthy();
    for (const cards of [
      [1, 3, 16, 7],
      [1, 3, 16, 7, 1],
      [1, 3, 16, 7, 33],
      [1, 3, 16, 7, 9],
      [1, 3, 4, 7, 12],
    ]) {
      expect(match.move(actor, { ...move, cards }, 10).error).toBeTruthy();
    }
    expect(match.view(actor)).toEqual(before);
    for (const discard of [[], [0, 32]]) {
      match.discard = discard;
      expect(match.move(actor, move, 10).error).toBeTruthy();
      expect(match.view(actor).hand).toEqual(before.hand);
    }
  });
});
describe("Xin bài", () => {
  function favor() {
    const state = setup();
    const { match, actor, target, observer } = state;
    match.hands.set(actor, [5, 6, 1]);
    match.hands.set(target, [33, 38, 16]);
    match.hands.set(observer, [70]);
    const play = { type: "favor", turn: match.turn, card: 5, target } as const;
    return { ...state, play };
  }
  it("Chỉ người được xin có thể chuyển đúng một lá. Đồng hồ lượt tiếp tục với 12 giây còn lại", () => {
    const { match, room, actor, target, observer, play } = favor();
    expect(match.move(actor, play, 18000)).toEqual({});
    expect(match.discard).toEqual([5]);
    const initial = match.favor!.request;
    expect(match.view(actor).turnClock).toEqual({ pausedMs: 12000 });
    expect(match.move(target, { type: "give", card: 33, request: initial }, 19000).error).toBeTruthy();
    expect(match.move(actor, { type: "draw", turn: match.turn }, 19001).error).toBeTruthy();
    match.sync(room, 23000);
    expect(match.next).toBe(38000);
    expect(match.view(observer).turnClock).toEqual({ pausedMs: 12000 });
    const give = { type: "give", card: 33, request: match.favor!.request } as const;
    expect(match.move(actor, give, 24000).error).toBeTruthy();
    expect(match.move(observer, give, 24000).error).toBeTruthy();
    expect(match.move(target, { ...give, card: 1 }, 24000).error).toBeTruthy();
    expect(match.move(target, { ...give, request: initial }, 24000).error).toBeTruthy();
    expect(match.move(target, give, 30000)).toEqual({});
    expect(match.move(target, give, 30001).error).toBeTruthy();
    match.sync(room, 38000);
    expect(match.next).toBe(42000);
    expect(match.view(target).turnClock).toEqual({ until: 42000, durationMs: 30000 });
    expect(match.view(actor).hand).toEqual([6, 1, 33]);
    expect(match.view(target).hand).toEqual([38, 16]);
    for (const id of [target, actor]) expect(match.view(id).transfer?.card).toBe(33);
    expect(match.view(observer).transfer).toEqual({
      favor: true,
      request: give.request,
      from: target,
      to: actor,
    });
  });
  for (const twice of [false, true]) {
    it(twice ? "Nope lần hai khôi phục Xin bài" : "Nope chặn Xin bài và đặt lại 5 giây", () => {
      const { match, room, actor, target, observer, play } = favor();
      match.move(actor, play, 1000);
      const nope = { type: "nope", request: match.favor!.request, card: 38 } as const;
      expect(match.move(target, nope, 5000)).toEqual({});
      match.sync(room, 6000);
      expect(match.next).toBe(10000);
      expect(match.move(observer, { ...nope, card: 70 }, 6500).error).toBeTruthy();
      if (twice) {
        expect(match.move(observer, { ...nope, card: 70, request: match.favor!.request }, 9000)).toEqual(
          {},
        );
        match.sync(room, 10000);
        expect(match.next).toBe(14000);
        match.sync(room, 14000);
        expect(match.favor?.stage).toBe("give");
        expect(match.next).toBe(29000);
        expect(match.discard).toEqual([5, 38, 70]);
      } else {
        match.sync(room, 10000);
        expect(match.favor).toBeUndefined();
        expect(match.next).toBe(39000);
        expect(match.discard).toEqual([5, 38]);
      }
      expect(match.transfer).toBeUndefined();
    });
  }
  it("Hết 15 giây trong lúc mất mạng, chỉ chuyển ngẫu nhiên một lá", () => {
    const { match, room, actor, target, play } = favor();
    match.move(actor, play, 100);
    match.sync(room, 5100);
    const before = match.view(target);
    room.players.find((p) => p.id === target)!.offlineUntil = 66000;
    match.sync(room, 15000);
    expect(match.view(target).favor).toEqual(before.favor);
    match.sync(room, 20100);
    match.sync(room, 20101);
    expect(match.view(target).hand).toHaveLength(2);
    expect(match.view(actor).hand).toHaveLength(3);
    expect(before.hand).toContain(match.view(actor).transfer!.card);
    expect(match.next).toBe(50000);
  });
  it("Từ chối tự xin, sai lượt, sai lá hoặc mục tiêu trống. Rời trận khi đang được xin sẽ khóa bài", () => {
    const { match, room, actor, target, observer, play } = favor();
    match.hands.set(observer, []);
    expect(match.move(actor, { ...play, target: actor }, 10).error).toBeTruthy();
    expect(match.move(actor, { ...play, target: observer }, 20).error).toBeTruthy();
    expect(match.move(actor, { ...play, card: 1 }, 30).error).toBeTruthy();
    expect(match.move(target, play, 40).error).toBeTruthy();
    match.move(actor, play, 50);
    room.players = room.players.filter((p) => p.id !== target);
    match.sync(room, 100);
    expect(match.favor).toBeUndefined();
    expect(match.hands.get(target)).toEqual([33, 38, 16]);
    expect(match.transfer).toBeUndefined();
    expect(match.targets()).toEqual([]);
  });
});

describe("Xem tương lai", () => {
  for (const [card, size] of [
    [39, 3],
    [53, 5],
  ]) {
    it.each([1, 2, 3, 4, 5, 6])(`${size}x xem riêng đúng thứ tự khi còn %i lá`, (length) => {
      const { match, room, actor, target, observer } = setup();
      const deck = [32, 65, 97, 135, 165, 195].slice(0, length);
      match.deck = [...deck];
      match.hands.set(actor, [card, 1]);
      const move = { type: "future", card, turn: match.turn } as const;
      expect(match.move(actor, { ...move, turn: "old" }, 1).error).toBeTruthy();
      expect(match.move(target, move, 1).error).toBeTruthy();
      expect(match.move(actor, { ...move, card: 1 }, 1).error).toBeTruthy();
      expect(match.move(actor, move, 4000)).toEqual({});
      expect(match.move(actor, move, 4001).error).toBeTruthy();
      match.sync(room, 8999);
      expect(match.view(actor).future).toBeUndefined();
      expect(match.view(observer).futureCounter?.size).toBe(size);
      match.sync(room, 9000);
      const result = match.view(actor).future!;
      expect(result.types).toEqual(deck.slice(0, size).map(kind));
      expect(match.view(observer).future).toBeUndefined();
      expect(match.view(target).future).toBeUndefined();
      expect(match.view("spectator").future).toBeUndefined();
      expect(match.next).toBe(35000);
      const close = { type: "closeFuture", request: result.request } as const;
      expect(match.move(target, close, 10000).error).toBeTruthy();
      expect(match.move(actor, { ...close, request: "old" }, 10000).error).toBeTruthy();
      expect(match.move(actor, close, 10000)).toEqual({});
      expect(match.view(actor).future).toBeUndefined();
      expect(match.discard).toEqual([card]);
      expect(match.deck).toEqual(deck);
      expect(match.move(actor, { type: "draw", turn: move.turn }, 11000)).toEqual({});
      expect(match.bomb).toBe(deck[0]);
      expect(match.deck).toEqual(deck.slice(1));
    });
  }

  it("Nope chặn xem trước, hết giờ lượt tự đóng kết quả khi xem lại bằng lá khác", () => {
    const { match, room, actor, target } = setup();
    match.hands.set(actor, [7, 21]);
    match.hands.set(target, [6]);
    match.deck = [3, 2, 1];
    const turn = match.turn;
    match.move(actor, { type: "future", card: 7, turn }, 1000);
    match.move(
      target,
      { type: "nope", card: 6, request: match.view(target).futureCounter!.request },
      5000,
    );
    match.sync(room, 10000);
    expect(match.view(actor).future).toBeUndefined();
    expect(match.discard).toEqual([7, 6]);
    expect(match.move(actor, { type: "future", card: 21, turn }, 11000)).toEqual({});
    match.sync(room, 16000);
    expect(match.view(actor).future?.types).toEqual([3, 2, 1]);
    match.sync(room, match.next);
    expect(match.current).not.toBe(actor);
    expect(match.view(actor).future).toBeUndefined();
    expect(match.view(match.current).future).toBeUndefined();
    expect(match.deck).toEqual([2, 1]);
  });
});

describe("Đổi thứ tự", () => {
  function reveal(card: number, length: number) {
    const state = setup();
    const { match, actor, room } = state;
    match.hands.set(actor, [card, 1]);
    const deck = [35, 67, 96, 129, 166, 199, 205].slice(0, length);
    match.deck = [...deck];
    expect(match.move(actor, { type: "future", turn: match.turn, card }, 1000)).toEqual({});
    expect(match.view(actor).future).toBeUndefined();
    match.sync(room, 6000);
    return { ...state, deck, result: match.view(actor).future! };
  }
  for (const [card, size] of [
    [42, 3],
    [54, 5],
  ]) {
    it.each([1, 2, 3, 4, 5, 7])(`${size}x đổi đúng các lá đã xem khi còn %i lá`, (length) => {
      const { match, actor, observer, deck, result } = reveal(card, length);
      expect(result.alter).toBe(true);
      expect(result.types).toEqual(deck.slice(0, size).map(kind));
      expect(match.view(observer).future).toBeUndefined();
      expect(match.view("spectator").future).toBeUndefined();
      const order = result.types.map((_, i) => i).reverse();
      const confirm = { type: "closeFuture", request: result.request, order } as const;
      expect(match.move(actor, confirm, 7000)).toEqual({});
      expect(match.move(actor, confirm, 7001).error).toBeTruthy();
      expect(match.deck).toEqual([...deck.slice(0, size).reverse(), ...deck.slice(size)]);
      expect(match.current).toBe(actor);
      expect(match.next).toBe(35000);
      expect(match.discard).toEqual([card]);
    });
  }
  it("Từ chối sai người, sai yêu cầu, trùng, thiếu, ngoài phạm vi và sửa Xem trước", () => {
    const { match, actor, target, result, deck } = reveal(10, 6);
    const confirm = { type: "closeFuture", request: result.request, order: [0, 1, 2] } as const;
    expect(match.move(target, { ...confirm, order: [2, 1, 0] }, 6100).error).toBeTruthy();
    expect(match.move(actor, { ...confirm, request: "old", order: [2, 1, 0] }, 6100).error).toBeTruthy();
    for (const order of [
      undefined,
      [1, 1, 2],
      [1, 2],
      [1, 2, 3],
      [0, 1, 2, 3],
      [0, -1, 1],
      [0, 0.5, 2],
    ]) {
      expect(match.move(actor, { ...confirm, order }, 6200).error).toBeTruthy();
    }
    expect(match.deck).toEqual(deck);
    expect(match.move(actor, { ...confirm, order: [0, 1, 2] }, 6300)).toEqual({});
    expect(match.deck).toEqual(deck);
    const see = reveal(7, 4);
    expect(
      see.match.move(see.actor, { ...confirm, request: see.result.request, order: [1, 0, 2] }, 7000)
        .error,
    ).toBeTruthy();
    expect(see.match.deck).toEqual(see.deck);
  });
  it("Hết lượt rút theo thứ tự ban đầu, không nhận xác nhận muộn", () => {
    const { match, room, actor, deck, result } = reveal(22, 7);
    match.sync(room, match.next);
    expect(match.deck).toEqual(deck.slice(1));
    expect(match.view(actor).future).toBeUndefined();
    expect(
      match.move(actor, { type: "closeFuture", request: result.request, order: [4, 3, 2, 1, 0] }, 35001)
        .error,
    ).toBeTruthy();
  });
  it("Nope chặn Đổi thứ tự trước khi lộ bài", () => {
    const { match, room, actor, target } = setup();
    match.hands.set(actor, [22]);
    match.hands.set(target, [6]);
    const deck = [...match.deck];
    match.move(actor, { type: "future", turn: match.turn, card: 22 }, 1000);
    const request = match.view(target).futureCounter!.request;
    expect(match.move(target, { type: "nope", card: 6, request }, 2000)).toEqual({});
    match.sync(room, 7000);
    expect(match.view(actor).future).toBeUndefined();
    expect(match.deck).toEqual(deck);
    expect(match.discard).toEqual([22, 6]);
  });
});

describe("Xáo bài", () => {
  function start() {
    const state = setup();
    const { match, actor, target, observer } = state;
    match.hands.set(actor, [36, 1]);
    match.hands.set(target, [6]);
    match.hands.set(observer, [38]);
    const deck = [0, 33, 67, 101, 133, 164, 194, 226];
    match.deck = [...deck];
    const play = { type: "shuffle", turn: match.turn, card: 36 } as const;
    return { ...state, deck, play };
  }
  it("Xáo toàn bộ đúng một lần, giữ lượt và giấu thứ tự mới", () => {
    const { match, room, actor, target, observer, deck, play } = start();
    expect(match.move(target, play, 1000).error).toBeTruthy();
    expect(match.move(actor, { ...play, turn: "old" }, 1000).error).toBeTruthy();
    for (const card of [1, 4]) expect(match.move(actor, { ...play, card }, 1000).error).toBeTruthy();
    expect(match.move(actor, play, 9000)).toEqual({});
    expect(match.move(actor, play, 9001).error).toBeTruthy();
    expect(match.move(actor, { type: "draw", turn: play.turn }, 9002).error).toBeTruthy();
    expect(match.view(actor).hand).toEqual([1]);
    expect(match.discard).toEqual([36]);
    match.sync(room, 13999);
    expect(match.deck).toEqual(deck);
    expect(match.view(actor).shuffleId).toBeUndefined();
    const request = match.view(target).shuffleCounter!.request;
    // A valid random permutation may be the identity. Check each Fisher-Yates step.
    const writes: string[] = [];
    match.deck = new Proxy(match.deck, {
      set(items, key, value) {
        writes.push(String(key));
        return Reflect.set(items, key, value);
      },
    });
    match.sync(room, 14000);
    match.sync(room, 14001);
    expect(writes.filter((_, i) => i % 2 === 0)).toEqual(["7", "6", "5", "4", "3", "2", "1"]);
    expect([...match.deck].sort()).toEqual([...deck].sort());
    expect(match.current).toBe(actor);
    expect(match.next).toBe(35000);
    for (const id of [actor, target, observer, "spectator"]) {
      const view = match.view(id);
      expect(view.shuffleId).toBe(request);
      expect(view.shuffleCounter).toBeUndefined();
      expect(view.remaining).toBe(deck.length);
      expect(view).not.toHaveProperty("deck");
      expect(view.future).toBeUndefined();
    }
    expect(match.move(actor, play, 14002).error).toBeTruthy();
    expect(match.move(actor, { type: "draw", turn: play.turn }, 14003)).toEqual({});
  });
  for (const twice of [false, true])
    it(twice ? "Nope thứ hai khôi phục xáo bài" : "Nope giữ nguyên thứ tự", () => {
      const { match, room, actor, target, observer, deck, play } = start();
      match.move(actor, play, 1000);
      const counter = (id: string, card: number, now: number) =>
        match.move(id, { type: "nope", card, request: match.view(id).shuffleCounter!.request }, now);
      expect(counter(target, 6, 5000)).toEqual({});
      match.sync(room, 6000);
      expect(match.view(actor).shuffleCounter?.blocked).toBe(true);
      if (twice) expect(counter(observer, 38, 9000)).toEqual({});
      match.sync(room, 10000);
      expect(match.deck).toEqual(deck);
      expect(match.view(actor).shuffleId).toBeUndefined();
      match.sync(room, 14000);
      expect(!!match.view(actor).shuffleId).toBe(twice);
      expect(match.discard).toEqual(twice ? [36, 6, 38] : [36, 6]);
      expect(match.current).toBe(actor);
    });
  it("Một lá giữ nguyên, chồng trống không tiêu lá Xáo bài", () => {
    const { match, room, actor, play } = start();
    match.deck = [];
    expect(match.move(actor, play, 1).error).toBeTruthy();
    match.deck = [0];
    expect(match.move(actor, play, 2)).toEqual({});
    match.sync(room, 5002);
    expect(match.deck).toEqual([0]);
    expect(match.view(actor).shuffleId).toBeTruthy();
  });
});

describe("Bỏ lượt", () => {
  function start() {
    const state = setup();
    const { match, actor, target, observer } = state;
    match.hands.set(actor, [2, 34, 11]);
    match.hands.set(target, [6, 66]);
    match.hands.set(observer, [38]);
    match.deck = [0, 33, 35];
    const play = { type: "skip", card: 2, turn: match.turn } as const;
    return { ...state, play };
  }
  it("Chỉ chủ lượt đánh đúng lá, chuyển sang người còn sống kế tiếp và không bốc", () => {
    const { match, actor, target, room, play } = start();
    const next = match.alive[(match.alive.indexOf(actor) + 1) % match.alive.length];
    expect(match.move(target, { ...play, card: 66 }, 1000).error).toBeTruthy();
    expect(match.move(actor, { ...play, turn: "cũ" }, 1000).error).toBeTruthy();
    match.hands.get(actor)!.push(3);
    for (const card of [3, 66]) expect(match.move(actor, { ...play, card }, 1000).error).toBeTruthy();
    expect(match.move(actor, play, 29000)).toEqual({});
    expect(match.move(actor, play, 29001).error).toBeTruthy();
    expect(match.move(actor, { type: "draw", turn: play.turn }, 29002).error).toBeTruthy();
    match.sync(room, 33999);
    expect(match.current).toBe(actor);
    expect(match.view(target).skipCounter?.deadline).toBe(34000);
    match.sync(room, 34000);
    expect(match.current).toBe(next);
    expect(match.next).toBe(64000);
    expect(match.turn).not.toBe(play.turn);
    expect(match.deck).toEqual([0, 33, 35]);
    expect(match.discard).toEqual([2]);
    expect(match.view(actor).hand).toEqual([34, 11, 3]);
    expect(match.view(actor).skipCounter).toBeUndefined();
  });
  it.each([1, 2])("Super Skip kết thúc toàn bộ khi còn %i lượt", (turns) => {
    const { match, room, actor, target, play } = start();
    match.turnsLeft = turns;
    match.hands.get(target)!.push(43);
    const next = match.alive[(match.alive.indexOf(actor) + 1) % match.alive.length];
    const superSkip = { ...play, card: 11 };
    expect(match.move(target, { ...play, card: 43 }, 1000).error).toBeTruthy();
    expect(match.move(actor, { ...play, card: 43 }, 1000).error).toBeTruthy();
    expect(match.move(actor, superSkip, 2000)).toEqual({});
    expect(match.view(target).skipCounter?.skip).toBe("all");
    expect(match.move(actor, superSkip, 2001).error).toBeTruthy();
    match.sync(room, 6999);
    expect(match.turnsLeft).toBe(turns);
    expect(match.current).toBe(actor);
    match.sync(room, 7000);
    expect(match.current).toBe(next);
    expect(match.turnsLeft).toBe(1);
    expect(match.next).toBe(37000);
    expect(match.deck).toEqual([0, 33, 35]);
    expect(match.discard).toEqual([11]);
    expect(match.view(actor).hand).toEqual([2, 34]);
  });
  it.each([false, true])("Super Skip khi còn hai lượt và có Nope thứ hai = %s", (twice) => {
    const { match, room, actor, target, observer, play } = start();
    match.turnsLeft = 2;
    match.move(actor, { ...play, card: 11 }, 18000);
    const nope = (id: string, card: number, now: number) =>
      match.move(id, { type: "nope", card, request: match.view(id).skipCounter!.request }, now);
    expect(nope(target, 6, 22000)).toEqual({});
    expect(match.view(actor).skipCounter).toMatchObject({ skip: "all", blocked: true });
    if (twice) expect(nope(observer, 38, 26000)).toEqual({});
    match.sync(room, twice ? 31000 : 27000);
    expect(match.current === actor).toBe(!twice);
    expect(match.turnsLeft).toBe(twice ? 1 : 2);
    expect(match.next).toBe(twice ? 61000 : 39000);
    expect(match.deck).toEqual([0, 33, 35]);
    expect(match.discard).toEqual(twice ? [11, 6, 38] : [11, 6]);
  });
  it("Hai lượt liên tiếp cần hai Skip, mỗi lượt có 30 giây", () => {
    const { match, actor, room, play } = start();
    match.turnsLeft = 2;
    const forged = { ...play, skip: "all" };
    match.move(actor, forged, 1000);
    expect(match.view(actor).skipCounter?.skip).toBe("one");
    match.sync(room, 6000);
    expect(match.current).toBe(actor);
    expect(match.turnsLeft).toBe(1);
    expect(match.next).toBe(36000);
    expect(match.move(actor, { ...play, card: 34 }, 6100).error).toBeTruthy();
    expect(match.move(actor, { ...play, card: 34, turn: match.turn }, 6200)).toEqual({});
    match.sync(room, 11200);
    expect(match.current).not.toBe(actor);
    expect(match.discard).toEqual([2, 34]);
    expect(match.deck).toEqual([0, 33, 35]);
  });
  for (const twice of [false, true])
    it(twice ? "Nope thứ hai khôi phục Bỏ lượt" : "Nope giữ lượt và thời gian còn lại", () => {
      const { match, actor, room, target, observer, play } = start();
      match.move(actor, play, 18000);
      const nope = (id: string, card: number, now: number) =>
        match.move(id, { type: "nope", card, request: match.view(id).skipCounter!.request }, now);
      expect(nope(target, 6, 22000)).toEqual({});
      match.sync(room, 23000);
      expect(match.view(actor).skipCounter?.blocked).toBe(true);
      if (twice) expect(nope(observer, 38, 26000)).toEqual({});
      match.sync(room, 27000);
      expect(match.current).toBe(actor);
      if (twice) match.sync(room, 31000);
      expect(match.current === actor).toBe(!twice);
      expect(match.next).toBe(twice ? 61000 : 39000);
      expect(match.deck).toEqual([0, 33, 35]);
      expect(match.discard).toEqual(twice ? [2, 6, 38] : [2, 6]);
    });
});

describe("Sao chép", () => {
  function start(source: number) {
    const { match, room } = setup();
    match.current = "a";
    match.hands.set("a", [15, 47, 4]);
    match.hands.set("b", [6, 2]);
    match.hands.set("c", [38]);
    match.deck = [7, 5, 1, 2, 9, 0];
    match.discard = [3, source];
    const copy = { type: "copy", source, card: 15, turn: match.turn } as const;
    return { match, room, copy };
  }
  it.each([0, 1, 6, 12, 16, 20, 79])("Không tìm lùi khi lá trên cùng là %i", (id) => {
    const { match, copy } = start(id);
    expect(match.view("a").copySource).toBeUndefined();
    expect(match.move("a", copy, 1000).error).toBeTruthy();
    expect(match.move("a", { ...copy, source: 3 }, 1000).error).toBeTruthy();
    expect(match.discard).toEqual([3, id]);
  });
  it("Không sao chép chồng rỗng, sai lượt, sai lá và hiệu ứng tự khai", () => {
    const { match, copy } = start(35);
    expect(match.move("a", { ...copy, source: 3 }, 1000).error).toBeTruthy();
    expect(match.move("a", { ...copy, card: 4 }, 1000).error).toBeTruthy();
    expect(match.move("a", { ...copy, turn: "old" }, 1000).error).toBeTruthy();
    expect(match.move("a", { ...copy, type: "attack" }, 1000).error).toBeTruthy();
    expect(match.move("b", copy, 1000).error).toBeTruthy();
    match.discard = [];
    expect(match.move("a", copy, 1000).error).toBeTruthy();
    expect(match.view("a").hand).toEqual([15, 47, 4]);
  });
  it("Lá chức năng trên cùng thuộc combo 5 không có hiệu ứng riêng", () => {
    const { match, copy } = start(9);
    const cards = [1, 5, 6, 7, 11];
    match.hands.set("a", [15, ...cards]);
    expect(match.move("a", { type: "five", cards, turn: match.turn }, 1000)).toEqual({});
    const request = match.view("a").steal!.request;
    expect(match.move("a", { type: "reclaim", request, card: 9 }, 1500)).toEqual({});
    expect(match.view("a").copySource).toBeUndefined();
    expect(match.move("a", { ...copy, source: 11 }, 2000).error).toBeTruthy();
  });
  it.each([
    [2, "a", 1, 1],
    [11, "b", 1, 1],
    [3, "b", 2, 1],
    [9, "a", 1, -1],
    [13, "c", 2, 1],
  ] as const)("Sao chép %i khi đang chịu Tấn công", (source, current, turnsLeft, direction) => {
    const { match, room, copy } = start(source);
    match.turnsLeft = 2;
    expect(match.move("a", { ...copy, target: "c" }, 1000)).toEqual({});
    expect(match.move("a", copy, 1001).error).toBeTruthy();
    expect(match.view("c").skipCounter).toMatchObject({ copied: true, deadline: 6000 });
    match.sync(room, 6000);
    expect(match.view("a")).toMatchObject({
      current,
      turnsLeft,
      direction,
      discard: [3, source, 15],
      remaining: 6,
    });
    expect(match.view("a").copySource).toBeUndefined();
  });
  it.each([5, 13, 14])("Lá %i cần một mục tiêu mới hợp lệ", (source) => {
    const { match, room, copy } = start(source);
    expect(match.move("a", copy, 1000).error).toBeTruthy();
    expect(match.move("a", { ...copy, target: "a" }, 1000).error).toBeTruthy();
    expect(match.move("a", { ...copy, target: "c" }, 1000)).toEqual({});
    match.sync(room, 6000);
    if (source === 5) expect(match.favor).toMatchObject({ stage: "give", target: "c" });
    if (source === 13) expect(match.current).toBe("c");
    if (source === 14) expect(match.view("b").blinded).toEqual(["c"]);
  });
  it.each([7, 10, 21, 22])("Giữ biến thể tương lai %i và chỉ cho người đánh xem", (source) => {
    const { match, room, copy } = start(source);
    expect(match.move("a", copy, 1000)).toEqual({});
    match.sync(room, 6000);
    expect(match.view("a").future).toMatchObject({
      size: source >= 21 ? 5 : 3,
      alter: source === 10 || source === 22,
    });
    expect(match.view("b").future).toBeUndefined();
  });
  it("Sao chép Xáo bài rồi khóa Sao chép lần hai", () => {
    const { match, room, copy } = start(36);
    expect(match.move("a", copy, 1000)).toEqual({});
    match.sync(room, 6000);
    expect(match.view("a").shuffleId).toBeTruthy();
    expect(match.move("a", { ...copy, card: 47, source: 15 }, 6200).error).toBeTruthy();
  });
  it.each([false, true])("Nope chặn Rút từ đáy được sao chép, phản đòn %s", (twice) => {
    const { match, room, copy } = start(8);
    match.deck = [7, 5, 9];
    match.move("a", copy, 1000);
    const nope = (id: string, card: number, now: number) =>
      match.move(id, { type: "nope", card, request: match.view(id).skipCounter!.request }, now);
    expect(nope("b", 6, 2000)).toEqual({});
    if (twice) expect(nope("c", 38, 3000)).toEqual({});
    match.sync(room, twice ? 8000 : 7000);
    expect(match.view("a").drawn).toBe(twice ? 9 : undefined);
    expect(match.current).toBe(twice ? "b" : "a");
    expect(match.view("a").copySource).toBeUndefined();
  });
});

describe("Bịt mắt", () => {
  function start() {
    const { match, room } = setup();
    match.current = "a";
    match.hands.set("a", [46, 3, 38, 13]);
    match.hands.set("b", [6, 1, 33, 2, 16, 48]);
    match.hands.set("c", [9]);
    match.deck = [4, 5, 0];
    const play = { type: "blind", card: 46, target: "b", turn: match.turn } as const;
    return { match, room, play };
  }
  it("Chặn tự chọn, sai lá, sai lượt, người đã loại và lệnh lặp", () => {
    const { match, room, play } = start();
    room.players.pop();
    match.sync(room, 200);
    for (const change of [{ target: "a" }, { target: "c" }, { card: 13 }, { turn: "old" }])
      expect(match.move("a", { ...play, ...change }, 500).error).toBeTruthy();
    expect(match.move("b", play, 500).error).toBeTruthy();
    match.hands.set("b", []);
    expect(match.move("a", play, 1000)).toEqual({});
    expect(match.move("a", play, 1001).error).toBeTruthy();
    expect(match.view("a").favor).toBeUndefined();
    expect(match.discard).toEqual([46]);
  });
  it.each([false, true])("Mục tiêu có thể Nope trước khi bị khóa, phản đòn %s", (twice) => {
    const { match, room, play } = start();
    match.move("a", play, 1000);
    const nope = (id: string, card: number, now: number) =>
      match.move(id, { type: "nope", card, request: match.view(id).blindCounter!.request }, now);
    expect(nope("b", 6, 2000)).toEqual({});
    if (twice) expect(nope("a", 38, 3000)).toEqual({});
    match.sync(room, twice ? 8000 : 7000);
    expect(match.view("b").blinded).toEqual(twice ? ["b"] : []);
    expect(match.view("b").hand).toHaveLength(5);
    expect(match.current).toBe("a");
    expect(match.next).toBe(twice ? 37000 : 36000);
    expect(match.discard).toEqual(twice ? [46, 6, 38] : [46, 6]);
  });
  it("Q5 úp bài đúng lượt đầu của Attack, vẫn gỡ đúng một bom và chơi tiếp lượt hai", () => {
    const { match, room, play } = start();
    match.deck = [0, 4, 5];
    match.move("a", play, 1000);
    match.sync(room, 6000);
    expect(match.move("a", { type: "attack", card: 3, turn: play.turn }, 7000)).toEqual({});
    match.sync(room, 12000);
    const turn = match.turn;
    const locked = match.view("b");
    expect(locked).toMatchObject({ current: "b", turnsLeft: 2, hand: [], blinded: ["b"] });
    expect(locked.counts.b).toBe(6);
    expect(match.move("b", { type: "skip", card: 2, turn }, 13000).error).toBeTruthy();
    expect(match.move("b", { type: "pair", cards: [16, 48] }, 13000).error).toBeTruthy();
    expect(match.move("b", { type: "nope", card: 6, request: "old" }, 13000).error).toBeTruthy();
    expect(match.move("b", { type: "draw", turn }, 14000)).toEqual({});
    expect(match.view("b")).toMatchObject({ hand: [], placing: true, discard: [46, 3, 1] });
    expect(match.move("b", { type: "place", turn, position: 2 }, 15000)).toEqual({});
    expect(match.view("b")).toMatchObject({
      hand: [6, 33, 2, 16, 48],
      current: "b",
      turnsLeft: 1,
      blinded: [],
      deadline: 45000,
    });
    expect(match.move("b", { type: "skip", card: 2, turn: match.turn }, 16000)).toEqual({});
  });
  it("Không khóa sớm, ẩn dữ liệu lá cũ và tự mở sau khi hết giờ", () => {
    const { match, room, play } = start();
    match.move("a", play, 1000);
    match.sync(room, 6000);
    match.move("a", { type: "attack", card: 3, turn: play.turn }, 7000);
    const request = match.view("b").skipCounter!.request;
    expect(match.move("b", { type: "nope", card: 6, request }, 8000)).toEqual({});
    match.sync(room, 13000);
    match.move("a", { type: "draw", turn: play.turn }, 14000);
    match.drawn = { player: "b", card: 2 };
    expect(match.view("b").drawn).toBeUndefined();
    expect(match.view("b").hand).toEqual([]);
    match.sync(room, 44000);
    expect(match.view("b")).toMatchObject({ current: "c", blinded: [], drawn: 5 });
  });
  it("Xóa dấu khi đối thủ rời phòng", () => {
    const { match, room, play } = start();
    match.move("a", play, 1000);
    match.sync(room, 6000);
    room.players.splice(1, 1);
    match.sync(room, 7000);
    expect(match.view("a").blinded).toEqual([]);
  });
});

describe("Rút từ đáy", () => {
  function start() {
    const { match, room } = setup();
    match.current = "a";
    match.hands.set("a", [40, 1, 33, 4]);
    match.hands.set("b", [6]);
    match.hands.set("c", [38]);
    match.deck = [7, 0, 9];
    const play = { type: "drawBottom", card: 40, turn: match.turn } as const;
    return { match, room, play };
  }
  it("Chỉ nhận lá đúng loại, đúng người, đúng lượt và khi còn bài để rút", () => {
    const { match, play } = start();
    expect(match.move("b", play, 1000).error).toBeTruthy();
    expect(match.move("a", { ...play, card: 4 }, 1000).error).toBeTruthy();
    expect(match.move("a", { ...play, turn: "old" }, 1000).error).toBeTruthy();
    expect(match.move("a", { ...play, card: 8 }, 1000).error).toBeTruthy();
    match.deck = [];
    expect(match.move("a", play, 1000).error).toBeTruthy();
    expect(match.discard).toEqual([]);
  });
  it.each([1, 2])("Rút kín đúng một lá cuối khi còn %i lượt", (turns) => {
    const { match, room, play } = start();
    match.turnsLeft = turns;
    expect(match.move("a", play, 1000)).toEqual({});
    expect(match.move("a", play, 1100).error).toBeTruthy();
    expect(match.move("a", { type: "draw", turn: play.turn }, 1200).error).toBeTruthy();
    match.sync(room, 5999);
    expect(match.deck).toEqual([7, 0, 9]);
    match.sync(room, 6000);
    expect(match.deck).toEqual([7, 0]);
    expect(match.view("a")).toMatchObject({
      drawn: 9,
      hand: [1, 33, 4, 9],
      turnsLeft: 1,
      deadline: 36000,
    });
    expect(match.view("b").drawn).toBeUndefined();
    expect(match.current).toBe(turns === 2 ? "a" : "b");
    expect(match.turn).not.toBe(play.turn);
    expect(match.move("a", { type: "draw", turn: play.turn }, 6100).error).toBeTruthy();
  });
  it.each([false, true])("Nope tạm dừng lượt, phản đòn lần hai %s", (twice) => {
    const { match, room, play } = start();
    match.move("a", play, 1000);
    const nope = (id: string, card: number, now: number) =>
      match.move(id, { type: "nope", card, request: match.view(id).skipCounter!.request }, now);
    expect(nope("b", 6, 2000)).toEqual({});
    if (twice) expect(nope("c", 38, 3000)).toEqual({});
    match.sync(room, twice ? 8000 : 7000);
    expect(match.deck).toEqual(twice ? [7, 0] : [7, 0, 9]);
    expect(match.current).toBe(twice ? "b" : "a");
    expect(match.discard).toEqual(twice ? [40, 6, 38] : [40, 6]);
    if (!twice) {
      expect(match.next).toBe(36000);
      expect(match.move("a", { type: "draw", turn: play.turn }, 7100)).toEqual({});
      expect(match.view("a").drawn).toBe(7);
    }
  });
  it("Gỡ đúng một lần và đặt lại bom trước khi chuyển lượt", () => {
    const { match, room, play } = start();
    match.deck = [7, 9, 0];
    match.move("a", play, 1000);
    match.sync(room, 6000);
    expect(match.view("a")).toMatchObject({
      placing: true,
      current: "a",
      deadline: 21000,
      turnClock: { pausedMs: 29000 },
      hand: [33, 4],
      discard: [40, 1],
    });
    expect(match.view("a").skipCounter).toBeUndefined();
    expect(match.move("a", { type: "place", turn: play.turn, position: 1 }, 8000)).toEqual({});
    expect(match.deck).toEqual([7, 0, 9]);
    expect(match.current).toBe("b");
  });
  it("Không có Gỡ bom thì bị loại, không rút thêm và không chuyển lượt dư", () => {
    const { match, room, play } = start();
    match.hands.set("a", [40, 4]);
    match.deck = [7, 9, 0];
    match.turnsLeft = 2;
    match.move("a", play, 1000);
    match.sync(room, 6000);
    expect(match.alive).toEqual(["b", "c"]);
    expect(match.deck).toEqual([7, 9]);
    expect(match.view("a")).toMatchObject({ hand: [], current: "b", turnsLeft: 1, discard: [40, 4, 0] });
  });
});

describe("Tấn công", () => {
  function start() {
    const { match, room } = setup();
    match.current = "a";
    match.hands.set("a", [3, 2]);
    match.hands.set("b", [35, 34, 11, 9, 6]);
    match.hands.set("c", [38]);
    match.deck = [4, 5, 0];
    const attack = { type: "attack", card: 3, turn: match.turn } as const;
    expect(match.move("b", { ...attack, card: 35 }, 100).error).toBeTruthy();
    expect(match.move("a", { ...attack, card: 2 }, 200).error).toBeTruthy();
    expect(match.move("a", attack, 1000)).toEqual({});
    expect(match.move("a", attack, 1100).error).toBeTruthy();
    return { match, room };
  }
  it("Không rút, mỗi lượt có 30 giây riêng và mã lượt mới", () => {
    const { match, room } = start();
    match.sync(room, 5999);
    expect(match.current).toBe("a");
    match.sync(room, 6000);
    expect(match.deck).toEqual([4, 5, 0]);
    expect(match.view("c")).toMatchObject({ current: "b", turnsLeft: 2, deadline: 36000 });
    const turn = match.turn;
    match.sync(room, 36000);
    expect(match.view("b")).toMatchObject({ current: "b", turnsLeft: 1, deadline: 66000 });
    expect(match.move("b", { type: "draw", turn }, 37000).error).toBeTruthy();
    expect(match.move("b", { type: "draw", turn: match.turn }, 38000)).toEqual({});
    expect(match.current).toBe("c");
    expect(match.deck).toEqual([0]);
    expect(match.hands.get("b")!.slice(-2)).toEqual([4, 5]);
  });
  it.each([
    ["attack", 35, "c", 2, 1],
    ["skip", 34, "b", 1, 1],
    ["skip", 11, "c", 1, 1],
    ["reverse", 9, "b", 1, -1],
  ] as const)("Đáp lại bằng %s (lá %i)", (type, card, current, turnsLeft, direction) => {
    const { match, room } = start();
    match.sync(room, 6000);
    expect(match.move("b", { type, card, turn: match.turn }, 7000)).toEqual({});
    match.sync(room, 12000);
    expect(match.view("a")).toMatchObject({ current, turnsLeft, direction, deadline: 42000 });
    expect(match.deck).toEqual([4, 5, 0]);
    expect(match.discard).toEqual([3, card]);
  });
  it.each([false, true])("Nope và phản đòn %s", (twice) => {
    const { match, room } = start();
    const turn = match.turn;
    const nope = (id: string, card: number, now: number) =>
      match.move(id, { type: "nope", card, request: match.view(id).skipCounter!.request }, now);
    expect(nope("b", 6, 2000)).toEqual({});
    if (twice) expect(nope("c", 38, 3000)).toEqual({});
    match.sync(room, twice ? 8000 : 7000);
    expect(match.discard).toEqual(twice ? [3, 6, 38] : [3, 6]);
    expect(match.deck).toEqual([4, 5, 0]);
    expect(match.current).toBe(twice ? "b" : "a");
    expect(match.turnsLeft).toBe(twice ? 2 : 1);
    if (!twice) {
      expect(match.turn).toBe(turn);
      expect(match.next).toBe(36000);
    }
  });
  it("Theo chiều ngược và xóa lượt dư khi nạn nhân bị loại", () => {
    const { match, room } = start();
    match.direction = -1;
    match.deck = [0, 4];
    match.sync(room, 6000);
    expect(match.current).toBe("c");
    expect(match.move("c", { type: "draw", turn: match.turn }, 7000)).toEqual({});
    expect(match.view("a")).toMatchObject({ current: "b", turnsLeft: 1 });
  });
});

describe("Tấn công chỉ định", () => {
  function start() {
    const { room } = setup();
    room.players.push({ id: "d", cat: "cam", name: "D", ready: true });
    room.capacity = 4;
    room.custom = cards.map((_, i) => (i === 1 ? 4 : i === 16 || i === 17 ? 8 : 0));
    const match = new Match(room, 0);
    match.current = "a";
    match.hands.set("a", [3, 38]);
    match.hands.set("b", [45, 35]);
    match.hands.set("c", [6]);
    match.hands.set("d", []);
    match.deck = [4, 5, 0];
    expect(match.move("a", { type: "attack", card: 3, turn: match.turn }, 1000)).toEqual({});
    match.sync(room, 6000);
    const move = { type: "targetedAttack", target: "d", card: 45, turn: match.turn } as const;
    return { match, room, move };
  }
  it.each([1, -1] as const)("Q4 bỏ qua C, D hết bài vẫn nhận đúng hai lượt, chiều %i", (direction) => {
    const { match, room, move } = start();
    match.direction = direction;
    expect(match.move("b", move, 7000)).toEqual({});
    expect(match.move("b", move, 7100).error).toBeTruthy();
    expect(match.view("d").favor).toBeUndefined();
    expect(match.view("c").skipCounter).toMatchObject({ target: "d", deadline: 12000 });
    match.sync(room, 11999);
    expect(match.current).toBe("b");
    match.sync(room, 12000);
    expect(match.view("d")).toMatchObject({ current: "d", turnsLeft: 2, deadline: 42000 });
    expect(match.deck).toEqual([4, 5, 0]);
    expect(match.move("d", { type: "draw", turn: match.turn }, 13000)).toEqual({});
    expect(match.view("a")).toMatchObject({ current: "d", turnsLeft: 1, deadline: 43000 });
    expect(match.move("d", { type: "draw", turn: match.turn }, 15000)).toEqual({});
    expect(match.current).toBe(direction === 1 ? "a" : "c");
    expect(match.hands.get("d")).toEqual([4, 5]);
    expect(match.discard).toEqual([3, 45]);
  });
  it("Từ chối sai lượt, sai lá, tự chọn và người đã bị loại", () => {
    const { match, room, move } = start();
    room.players = room.players.filter((p) => p.id !== "c");
    match.sync(room, 6200);
    for (const change of [
      { target: "b" },
      { target: "c" },
      { target: "x" },
      { card: 35 },
      { turn: "old" },
    ])
      expect(match.move("b", { ...move, ...change }, 7000).error).toBeTruthy();
    expect(match.move("a", move, 7000).error).toBeTruthy();
    expect(match.move("b", { ...move, type: "attack" }, 7000).error).toBeTruthy();
    expect(match.view("b")).toMatchObject({ hand: [45, 35], turnsLeft: 2, discard: [3] });
  });
  it.each([false, true])("Nope giữ nguyên hai lượt, phản đòn lần hai %s", (twice) => {
    const { match, room, move } = start();
    match.move("b", move, 7000);
    const nope = (id: string, card: number, now: number) =>
      match.move(id, { type: "nope", card, request: match.view(id).skipCounter!.request }, now);
    expect(nope("c", 6, 8000)).toEqual({});
    if (twice) expect(nope("a", 38, 9000)).toEqual({});
    match.sync(room, twice ? 14000 : 13000);
    expect(match.turnsLeft).toBe(2);
    expect(match.current).toBe(twice ? "d" : "b");
    expect(match.next).toBe(twice ? 44000 : 42000);
    expect(match.discard).toEqual(twice ? [3, 45, 6, 38] : [3, 45, 6]);
  });
  it("Mục tiêu rời trận trước khi chốt phản đòn", () => {
    const { match, room, move } = start();
    match.move("b", move, 7000);
    room.players.pop();
    match.sync(room, 8000);
    expect(match.view("b")).toMatchObject({
      current: "b",
      turnsLeft: 2,
      discard: [3, 45],
      deadline: 37000,
    });
    expect(match.view("b").skipCounter).toBeUndefined();
  });
});

describe("Đảo chiều", () => {
  function start() {
    const { match, room } = setup();
    match.current = "a";
    match.hands.set("a", [41, 2]);
    match.hands.set("b", [6, 73]);
    match.hands.set("c", [38, 9]);
    match.deck = [0, 35, 66];
    const reverse = { type: "reverse", turn: match.turn, card: 41 } as const;
    return { match, room, reverse };
  }
  it("Chỉ nhận lá đúng lượt, đổi hướng sau phản đòn và có thể đổi lại", () => {
    const { match, room, reverse } = start();
    expect(match.move("b", { ...reverse, card: 73 }, 1000).error).toBeTruthy();
    for (const card of [2, 9]) expect(match.move("a", { ...reverse, card }, 1000).error).toBeTruthy();
    expect(match.move("a", { ...reverse, turn: "old" }, 1000).error).toBeTruthy();
    expect(match.move("a", reverse, 2000)).toEqual({});
    expect(match.move("a", reverse, 2001).error).toBeTruthy();
    match.sync(room, 6999);
    expect(match.direction).toBe(1);
    expect(match.current).toBe("a");
    match.sync(room, 7000);
    expect(match.view("b").direction).toBe(-1);
    expect(match.current).toBe("c");
    expect(match.next).toBe(37000);
    expect(match.move("c", { ...reverse, card: 9, turn: match.turn }, 8000)).toEqual({});
    match.sync(room, 13000);
    expect(match.direction).toBe(1);
    expect(match.current).toBe("a");
    expect(match.discard).toEqual([41, 9]);
    expect(match.deck).toEqual([0, 35, 66]);
  });
  it("Q1 đảo chiều ngay nhưng vẫn còn lượt thứ hai", () => {
    const { match, room, reverse } = start();
    match.turnsLeft = 2;
    match.move("a", reverse, 2000);
    match.sync(room, 7000);
    expect(match.direction).toBe(-1);
    expect(match.turnsLeft).toBe(1);
    expect(match.current).toBe("a");
    expect(match.turn).not.toBe(reverse.turn);
    expect(match.next).toBe(37000);
    expect(match.deck).toEqual([0, 35, 66]);
    match.move("a", { type: "skip", turn: match.turn, card: 2 }, 8000);
    match.sync(room, 13000);
    expect(match.current).toBe("c");
  });
  for (const twice of [false, true])
    it(twice ? "Nope thứ hai khôi phục Đảo chiều" : "Nope chặn đổi hướng và giữ lượt", () => {
      const { match, room, reverse } = start();
      match.move("a", reverse, 18000);
      const nope = (id: string, card: number, now: number) =>
        match.move(id, { type: "nope", card, request: match.view(id).skipCounter!.request }, now);
      expect(nope("b", 6, 22000)).toEqual({});
      if (twice) expect(nope("c", 38, 26000)).toEqual({});
      match.sync(room, twice ? 31000 : 27000);
      expect(match.current).toBe(twice ? "c" : "a");
      expect(match.direction).toBe(twice ? -1 : 1);
      expect(match.next).toBe(twice ? 61000 : 39000);
      expect(match.deck).toEqual([0, 35, 66]);
      expect(match.discard).toEqual(twice ? [41, 6, 38] : [41, 6]);
    });
  for (const action of ["rút", "nổ", "gỡ", "rời", "hết giờ"])
    it("Giữ hướng sau khi người kế tiếp " + action, () => {
      const { match, room, reverse } = start();
      match.move("a", reverse, 2000);
      match.sync(room, 7000);
      if (action === "rời") {
        room.players = room.players.filter((p) => p.id !== "c");
        match.sync(room, 7100);
      } else {
        if (action === "rút" || action === "hết giờ") match.deck.shift();
        if (action === "gỡ") match.hands.get("c")!.push(1);
        if (action === "hết giờ") match.sync(room, match.next);
        else expect(match.move("c", { type: "draw", turn: match.turn }, 7100)).toEqual({});
        if (action === "gỡ")
          expect(match.move("c", { type: "place", turn: match.turn, position: 0 }, 7500)).toEqual({});
      }
      expect(match.current).toBe("b");
      expect(match.direction).toBe(-1);
    });
});
