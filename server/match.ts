import { randomInt, randomUUID } from "node:crypto";
import {
  kind,
  skipMode,
  cardAction,
  normalCat,
  feralCat,
  validMatchingCombo,
  validFive,
  futureSize,
  type Future,
  type FutureCounter,
  type ShuffleCounter,
  type SkipCounter,
  type Favor,
  type BlindCounter,
  type MatchView,
  type Move,
  type Transfer,
} from "../src/match";
import { deckInfo, type Room, type Result } from "../src/rooms";

function shuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}
type Steal = {
  request: string;
  cards: number[];
  target?: string;
  discardChoices?: number[];
  options: Map<string, number>;
  deadline: number;
  remaining: number;
};
const invalid = { error: "Lựa chọn không còn hợp lệ." };
const pickMs = 10_000;
export class Match {
  hands = new Map<string, number[]>();
  alive: string[] = [];
  deck: number[] = [];
  discard: number[] = [];
  private comboTop?: number;
  private get copySource() {
    const top = this.discard.at(-1);
    return top !== undefined && top !== this.comboTop && cardAction(top) ? top : undefined;
  }
  current: string;
  turn: string = randomUUID();
  turnsLeft = 1;
  direction: 1 | -1 = 1;
  deadline: number;
  steal?: Steal;
  transfer?: Transfer;
  private pending?: Favor | BlindCounter | FutureCounter | ShuffleCounter | SkipCounter;
  private blinded = new Set<string>();
  get blindActive() {
    return !this.winner && this.blinded.has(this.current);
  }
  private shuffleId?: string;
  private future?: Future;
  get favor() {
    return this.pending &&
      "target" in this.pending &&
      !("skip" in this.pending) &&
      !("blind" in this.pending)
      ? this.pending
      : undefined;
  }
  private pausedMs = 0;
  private readonly types: number[];
  private miss?: { request: string; from: string; to: string; kind?: number };
  drawn?: { player: string; card: number };
  bomb?: number;
  constructor(
    room: Room,
    now: number,
    readonly preview = false,
  ) {
    this.alive = room.players.map((p) => p.id);
    this.current = preview ? this.alive.at(-1)! : this.alive[randomInt(this.alive.length)];
    this.deadline = preview ? Infinity : now + 30_000;
    let serial = 0;
    const card = (type: number) => 32 * serial++ + type;
    const { values } = deckInfo(room);
    // Offer the deck's public catalogue, independent of the target's hand.
    this.types = values.flatMap((count, index) => (index !== 0 && count > 0 ? [index] : []));
    if (preview) {
      this.alive.forEach((id, i) =>
        this.hands.set(
          id,
          id === this.current
            ? [3, 16, 16, 16, 4, 1, 6].map(card)
            : i === 0
              ? [1, 3, 4, 5, 6].map(card)
              : Array.from({ length: [5, 4, 6, 4, 5, 5, 4, 36][i] }, () => card(randomInt(1, 21))),
        ),
      );
      this.discard = [2, 0, 1, 5, 7, 9].map(card);
      const sample = [5, 7, 21, 10, 22, 2, 11, 9, 5, 13, 8, 1, 14, 15, 12, 12];
      this.deck = Array.from({ length: 34 }, (_, i) =>
        card(sample[i] ?? [5, 7, 4, 1, 6, 2, 3, 9][i % 8]),
      );
      return;
    }
    const groups = values.map((count, type) => Array.from({ length: count }, () => card(type)));
    const [bombs, defuses, ...rest] = groups;
    const pool = shuffle(rest.flat());
    for (const player of this.alive) this.hands.set(player, [...pool.splice(0, 4), defuses.pop()!]);
    this.deck = shuffle([...pool, ...bombs, ...defuses]);
  }
  get next() {
    return this.alive.length <= 1
      ? Infinity
      : (this.pending?.deadline ?? this.steal?.deadline ?? this.deadline);
  }
  get winner() {
    return this.alive.length === 1 ? this.alive[0] : undefined;
  }
  targets() {
    return this.alive.filter((id) => id !== this.current && this.hands.get(id)!.length > 0);
  }
  view(self: string): MatchView {
    const s = this.steal,
      t = this.transfer;
    const mine = self === this.current;
    const hidden = mine && this.blindActive;
    // A response or a card choice has its own deadline while the turn clock is frozen.
    const paused =
      this.pending || this.bomb !== undefined
        ? this.pausedMs
        : s?.target || s?.discardChoices
          ? s.remaining
          : undefined;
    return {
      turnClock:
        this.winner || !Number.isFinite(this.deadline)
          ? undefined
          : paused !== undefined
            ? { pausedMs: paused }
            : {
                until: this.deadline,
                durationMs: this.preview ? 1600 : 30000,
              },
      hand: !hidden && this.alive.includes(self) ? [...this.hands.get(self)!] : [],
      blinded: this.winner ? [] : [...this.blinded],
      blindCounter: this.pending && "blind" in this.pending ? { ...this.pending } : undefined,
      counts: Object.fromEntries(this.alive.map((id) => [id, this.hands.get(id)!.length])),
      current: this.current,
      turnsLeft: this.turnsLeft,
      direction: this.direction,
      turn: this.turn,
      winner: this.winner,
      discard: [...this.discard],
      copySource: this.copySource,
      remaining: this.deck.length,
      drawn:
        !hidden && this.drawn?.player === self && this.hands.get(self)?.includes(this.drawn.card)
          ? this.drawn.card
          : undefined,
      placing: this.bomb !== undefined && mine,
      deadline: Number.isFinite(this.next) ? this.next : undefined,
      steal: s && {
        request: s.request,
        actor: this.current,
        target: s.target,
        discardChoices: mine && s.discardChoices ? [...s.discardChoices] : undefined,
        deadline: s.deadline,
        types: mine && s.target && s.cards.length === 3 ? [...this.types] : undefined,
        options: mine && s.target && s.cards.length === 2 ? [...s.options.keys()] : undefined,
      },
      miss:
        this.miss?.to === self
          ? { request: this.miss.request, from: this.miss.from, kind: this.miss.kind }
          : undefined,
      futureCounter: this.pending && "size" in this.pending ? { ...this.pending } : undefined,
      shuffleCounter: this.pending && "shuffle" in this.pending ? { ...this.pending } : undefined,
      skipCounter: this.pending && "skip" in this.pending ? { ...this.pending } : undefined,
      shuffleId: this.shuffleId,
      future:
        mine && !this.winner && this.future
          ? { ...this.future, types: [...this.future.types] }
          : undefined,
      favor: this.favor && { ...this.favor },
      transfer: t && {
        ...(t.favor ? { favor: true } : {}),
        request: t.request,
        from: t.from,
        to: t.to,
        ...(!hidden && (self === t.to || (t.favor && self === t.from))
          ? { ...(t.option !== undefined ? { option: t.option } : {}), card: t.card }
          : {}),
      },
    };
  }
  private advance(
    now: number,
    mode: "one" | "all" | "attack" | "eliminate" | { target: string } = "one",
  ) {
    this.blinded.delete(this.current);
    if (mode === "one" && this.turnsLeft > 1) {
      this.turnsLeft--;
    } else {
      const i = this.alive.indexOf(this.current);
      // Find the neighbour before removing the old seat, in either direction.
      const next = (i + this.direction + this.alive.length) % this.alive.length;
      this.current = typeof mode === "object" ? mode.target : this.alive[next];
      if (mode === "eliminate") this.alive.splice(i, 1);
      this.turnsLeft = mode === "attack" || typeof mode === "object" ? 2 : 1;
    }
    this.turn = randomUUID();
    this.pending = undefined;
    this.future = undefined;
    this.deadline = this.preview
      ? this.current === this.alive.at(-1) || this.blindActive
        ? Infinity
        : now + 1600
      : now + 30_000;
    this.steal = undefined;
  }
  private place(position: number, now: number) {
    this.deck.splice(position, 0, this.bomb!);
    this.bomb = undefined;
    this.advance(now);
  }
  private draw(now: number, from: "top" | "bottom" = "top") {
    this.future = undefined;
    const hand = this.hands.get(this.current)!;
    const card = (from === "bottom" ? this.deck.pop() : this.deck.shift())!;
    if (kind(card) === 0) {
      const index = hand.findIndex((c) => kind(c) === 1);
      if (index < 0) {
        this.discard.push(...hand.splice(0), card);
        this.advance(now, "eliminate");
        return;
      }
      this.discard.push(...hand.splice(index, 1));
      this.bomb = card;
      this.pausedMs = Math.max(0, this.deadline - now);
      this.deadline = now + 15_000;
      return;
    }
    hand.push(card);
    this.drawn = { player: this.current, card };
    if (!this.preview || from === "bottom" || this.blindActive) this.advance(now);
    else if (this.blinded.size && this.deck.length) {
      // In the solo preview, let the tester draw for the marked opponent.
      this.current = [...this.blinded][0];
    }
  }
  private failCall(now: number, requested?: number): Result {
    const s = this.steal!;
    this.miss = { request: s.request, from: s.target!, to: this.current, kind: requested };
    this.deadline = now + s.remaining;
    this.steal = undefined;
    return {};
  }
  private reclaim(id: number, now: number): Result {
    const s = this.steal;
    if (!s?.discardChoices?.includes(id) || kind(id) === 0) return invalid;
    const index = this.discard.indexOf(id);
    if (index < 0) return invalid;
    this.discard.splice(index, 1);
    this.hands.get(this.current)!.push(id);
    this.transfer = { request: s.request, from: null, to: this.current, card: id, option: String(id) };
    this.deadline = now + s.remaining;
    this.steal = undefined;
    return {};
  }
  private resolve(option: string | number, now: number): Result {
    const s = this.steal;
    if (!s?.target || !this.targets().includes(s.target)) return invalid;
    const other = this.hands.get(s.target)!;
    let card: number | undefined;
    if (s.cards.length === 3) {
      if (typeof option !== "number" || !this.types.includes(option)) return invalid;
      card = other.find((id) => kind(id) === option);
      if (card === undefined) return this.failCall(now, option);
    } else {
      if (typeof option !== "string") return invalid;
      card = s.options.get(option);
      if (card === undefined) return invalid;
    }
    const index = other.indexOf(card);
    if (index < 0) return invalid;
    other.splice(index, 1);
    this.hands.get(this.current)!.push(card);
    this.transfer = {
      request: s.request,
      from: s.target,
      to: this.current,
      card,
      option: String(option),
    };
    this.deadline = now + s.remaining;
    this.steal = undefined;
    return {};
  }
  private endResponse(now: number) {
    this.deadline = now + this.pausedMs;
    this.pending = undefined;
  }
  private give(card: number, now: number): Result {
    const f = this.favor!;
    const hand = this.hands.get(f.target)!;
    const index = hand.indexOf(card);
    if (index === -1) return invalid;
    hand.splice(index, 1);
    this.hands.get(this.current)!.push(card);
    this.transfer = { favor: true, request: f.request, from: f.target, to: this.current, card };
    this.endResponse(now);
    return {};
  }
  private respond(self: string, data: Move, now: number): Result {
    const f = this.pending!;
    if ((data.type !== "give" && data.type !== "nope") || data.request !== f.request) return invalid;
    if (data.type === "give")
      return f.stage === "give" && self === f.target ? this.give(data.card, now) : invalid;
    const hand = this.hands.get(self)!;
    if (f.stage !== "counter" || !hand.includes(data.card) || kind(data.card) !== 6) return invalid;
    this.discard.push(...hand.splice(hand.indexOf(data.card), 1));
    f.blocked = !f.blocked;
    f.request = randomUUID();
    f.deadline = now + 5000;
    return {};
  }
  private syncResponse(now: number) {
    const f = this.pending!;
    if (this.alive.length < 2 || ("target" in f && !this.alive.includes(f.target))) {
      this.endResponse(now);
      return true;
    }
    if (now < f.deadline) return false;
    if ("blind" in f) {
      if (!f.blocked) this.blinded.add(f.target);
      this.endResponse(now);
      return true;
    }
    if ("skip" in f) {
      if (f.blocked) this.endResponse(now);
      else if (f.skip === "drawBottom") {
        // Resume the turn clock before a bomb can pause it again for placement.
        this.endResponse(now);
        this.draw(now, "bottom");
      } else {
        if (f.skip === "reverse") this.direction = this.direction === 1 ? -1 : 1;
        this.advance(
          now,
          f.skip === "targetedAttack" ? { target: f.target } : f.skip === "reverse" ? "one" : f.skip,
        );
      }
      return true;
    }
    if ("shuffle" in f) {
      if (!f.blocked) {
        shuffle(this.deck);
        this.shuffleId = f.request;
      }
      this.endResponse(now);
      return true;
    }
    if ("size" in f) {
      // Reveal types only, in draw order. No physical deck IDs leave the server.
      if (!f.blocked)
        this.future = {
          request: randomUUID(),
          size: f.size,
          alter: f.alter,
          types: this.deck.slice(0, f.size).map(kind),
        };
      this.endResponse(now);
      return true;
    }
    const hand = this.hands.get(f.target)!;
    if (f.blocked || hand.length === 0) {
      this.endResponse(now);
      return true;
    }
    if (f.stage === "counter") {
      f.stage = "give";
      f.request = randomUUID();
      f.deadline += 15000;
    }
    if (now >= f.deadline) this.give(hand[randomInt(hand.length)], now);
    return true;
  }
  // Presence and game deadlines are reconciled before every command and on timers.
  sync(room: Room, now: number) {
    let changed = false;
    for (const id of [...this.alive]) {
      if (room.players.some((p) => p.id === id)) continue;
      this.blinded.delete(id);
      changed = true;
      if (id === this.current) {
        if (this.bomb !== undefined) {
          this.deck.splice(randomInt(this.deck.length + 1), 0, this.bomb);
          this.bomb = undefined;
        }
        this.advance(now, "eliminate");
      } else this.alive.splice(this.alive.indexOf(id), 1);
    }
    if (this.pending) return this.syncResponse(now) || changed;
    const s = this.steal;
    if (
      s &&
      (this.winner ||
        (!s.discardChoices &&
          (!this.targets().length || (s.target && !this.targets().includes(s.target)))))
    ) {
      this.steal = undefined;
      this.deadline = now + s.remaining;
      return true;
    }
    if (!this.alive.length || now < this.next) return changed;
    if (this.preview && this.current !== this.alive.at(-1)) {
      if (this.turnsLeft > 1) {
        this.advance(now);
        return true;
      }
      this.current = this.alive.at(-1)!;
      this.turn = randomUUID();
      this.deadline = Infinity;
      return true;
    }
    if (s?.discardChoices) {
      this.reclaim(s.discardChoices[randomInt(s.discardChoices.length)], now);
    } else if (s?.target) {
      if (s.cards.length === 3) this.failCall(now);
      else this.resolve([...s.options.keys()][randomInt(s.options.size)], now);
    } else if (this.bomb !== undefined) this.place(randomInt(this.deck.length + 1), now);
    else {
      this.steal = undefined;
      if (!this.preview) this.draw(now);
    }
    return true;
  }
  move(self: string, data: Move, now: number): Result {
    if (!data || this.winner || !this.alive.includes(self) || now >= this.next) return invalid;
    if (self === this.current && this.blindActive && data.type !== "draw" && data.type !== "place")
      return invalid;
    if (this.pending) return this.respond(self, data, now);
    if (self !== this.current) return invalid;
    if (this.future) {
      if (data.type !== "closeFuture" || data.request !== this.future.request) return invalid;
      const { order } = data;
      if (this.future.alter) {
        // Positions refer to the original prefix, even for multiple copies of one type.
        const count = this.future.types.length;
        if (
          !Array.isArray(order) ||
          order.length !== count ||
          new Set(order).size !== count ||
          !order.every((i) => Number.isInteger(i) && i >= 0 && i < count)
        )
          return invalid;
        this.deck.splice(0, count, ...order.map((i) => this.deck[i]));
      } else if (order !== undefined) return invalid;
      this.future = undefined;
      return {};
    }
    const hand = this.hands.get(self)!;
    const s = this.steal;
    if (this.bomb !== undefined) {
      if (
        data.type !== "place" ||
        data.turn !== this.turn ||
        !Number.isInteger(data.position) ||
        data.position < 0 ||
        data.position > this.deck.length
      )
        return invalid;
      this.place(data.position, now);
      return {};
    }
    if (s) {
      if (s.discardChoices)
        return data.type === "reclaim" && data.request === s.request
          ? this.reclaim(data.card, now)
          : invalid;
      if (data.type === "nameCard" && s.cards.length === 3 && data.request === s.request)
        return this.resolve(data.kind, now);
      if (data.type === "pick" && s.cards.length === 2 && data.request === s.request)
        return this.resolve(data.option, now);
      if (
        data.type !== "target" ||
        data.request !== s.request ||
        s.target ||
        !this.targets().includes(data.player)
      )
        return invalid;
      s.target = data.player;
      s.remaining = this.deadline - now;
      s.deadline = now + pickMs;
      if (s.cards.length === 2)
        for (const card of shuffle([...this.hands.get(data.player)!])) s.options.set(randomUUID(), card);
      this.hands.set(
        self,
        hand.filter((id) => !s.cards.includes(id)),
      );
      this.discard.push(...s.cards);
      this.comboTop = s.cards.at(-1);
      return {};
    }
    if (
      data.type === "copy" ||
      data.type === "favor" ||
      data.type === "future" ||
      data.type === "shuffle" ||
      data.type === "attack" ||
      data.type === "drawBottom" ||
      data.type === "targetedAttack" ||
      data.type === "blind" ||
      data.type === "reverse" ||
      data.type === "skip"
    ) {
      if (data.turn !== this.turn || !hand.includes(data.card)) return invalid;
      // Resolve before spending Copy. Only the physical Copy card moves to the discard pile.
      const copied = data.type === "copy";
      const source = copied ? this.copySource : data.card;
      if (source === undefined || (copied && (kind(data.card) !== 15 || data.source !== source)))
        return invalid;
      const action = cardAction(source);
      if (!action || (!copied && action !== data.type)) return invalid;
      const target = "target" in data ? data.target : undefined;
      const response = {
        ...(copied ? { copied: true } : {}),
        request: randomUUID(),
        stage: "counter" as const,
        blocked: false,
        deadline: now + 5000,
      };
      if (action === "targetedAttack" || action === "blind") {
        if (!target || target === self || !this.alive.includes(target)) return invalid;
        this.pending =
          action === "blind"
            ? { ...response, blind: true, target }
            : { ...response, skip: "targetedAttack", target };
      } else if (action === "reverse" || action === "attack" || action === "drawBottom") {
        if (action === "drawBottom" && !this.deck.length) return invalid;
        this.pending = { ...response, skip: action };
      } else if (action === "skip") {
        const skip = skipMode(source);
        if (!skip) return invalid;
        this.pending = { ...response, skip };
      } else if (action === "shuffle") {
        if (!this.deck.length) return invalid;
        this.pending = { ...response, shuffle: true };
      } else if (action === "future") {
        const size = futureSize(source);
        if (!size || !this.deck.length) return invalid;
        const type = kind(source);
        this.pending = { ...response, size, alter: type === 10 || type === 22 };
      } else {
        if (!target || !this.targets().includes(target)) return invalid;
        this.pending = { ...response, target };
      }
      this.discard.push(...hand.splice(hand.indexOf(data.card), 1));
      this.transfer = undefined;
      this.miss = undefined;
      this.pausedMs = this.deadline - now;

      return {};
    }
    if (data.type === "five") {
      if (
        data.turn !== this.turn ||
        !Array.isArray(data.cards) ||
        !validFive(data.cards) ||
        !data.cards.every((id) => hand.includes(id))
      )
        return invalid;
      // Freeze physical IDs before spending the combo. Older copies of those types remain eligible.
      const discardChoices = this.discard.filter((id) => kind(id) !== 0).reverse();
      if (!discardChoices.length) return invalid;
      this.steal = {
        request: randomUUID(),
        cards: [...data.cards],
        discardChoices,
        options: new Map(),
        deadline: now + pickMs,
        remaining: this.deadline - now,
      };
      this.hands.set(
        self,
        hand.filter((id) => !data.cards.includes(id)),
      );
      this.discard.push(...data.cards);
      this.comboTop = data.cards.at(-1);
      this.transfer = undefined;
      this.miss = undefined;
      return {};
    }
    if (data.type === "draw" && data.turn === this.turn && this.deck.length) {
      this.draw(now);
      if (this.preview) this.turn = randomUUID();
      return {};
    }
    if (
      this.preview &&
      data.type === "play" &&
      hand.includes(data.card) &&
      !cardAction(data.card) &&
      kind(data.card) !== 15 &&
      !feralCat(data.card) &&
      !normalCat(data.card)
    ) {
      this.discard.push(...hand.splice(hand.indexOf(data.card), 1));
      return {};
    }
    if (
      (data.type !== "pair" && data.type !== "triple") ||
      !Array.isArray(data.cards) ||
      data.cards.length !== (data.type === "pair" ? 2 : 3) ||
      !this.targets().length
    )
      return invalid;
    const combo = [...data.cards];
    if (!validMatchingCombo(combo) || !combo.every((id) => hand.includes(id))) return invalid;
    this.steal = {
      request: randomUUID(),
      cards: combo,
      options: new Map(),
      deadline: this.preview ? now + 30_000 : this.deadline,
      remaining: this.deadline - now,
    };
    this.transfer = undefined;
    this.miss = undefined;
    return {};
  }
}
