// Physical card IDs are private until played. Only one-use random handles cross
// the wire for a hidden choice, never the IDs used to render the owner's hand.
export const kind = (id: number) => id % 32;
export function skipMode(id: number) {
  const type = kind(id);
  return type === 2 ? "one" : type === 11 ? "all" : undefined;
}
export function turnAction(id: number) {
  if (kind(id) === 3) return "attack";
  if (kind(id) === 8) return "drawBottom";
  if (kind(id) === 9) return "reverse";
  return skipMode(id) ? "skip" : undefined;
}
export const normalCat = (id: number) => kind(id) >= 16 && kind(id) <= 20;
export const feralCat = (id: number) => kind(id) === 12;
export function validMatchingCombo(ids: number[]) {
  if ((ids.length !== 2 && ids.length !== 3) || new Set(ids).size !== ids.length) return false;
  const base = ids.find((id) => !feralCat(id));
  if (base === undefined || kind(base) === 0) return false;
  return ids.every((id) => kind(id) === kind(base) || (normalCat(base) && feralCat(id)));
}
export function validFive(ids: number[]) {
  return (
    ids.length === 5 &&
    ids.every(Number.isSafeInteger) &&
    new Set(ids.map(kind)).size === 5 &&
    !ids.some((id) => kind(id) === 0) &&
    (!ids.some(feralCat) || ids.some(normalCat))
  );
}
export function futureSize(id: number) {
  const type = kind(id);
  if (type === 7 || type === 10) return 3;
  if (type === 21 || type === 22) return 5;
  return 0;
}
export function cardAction(id: number) {
  switch (kind(id)) {
    case 4:
      return "shuffle";
    case 5:
      return "favor";
    case 13:
      return "targetedAttack";
    case 14:
      return "blind";
    default:
      return futureSize(id) ? "future" : turnAction(id);
  }
}
type ResponseWindow = {
  copied?: boolean;
  request: string;
  blocked: boolean;
  deadline: number;
};
export type Favor = ResponseWindow & { target: string; stage: "counter" | "give" };
export type BlindCounter = ResponseWindow & { target: string; stage: "counter"; blind: true };
type FutureEffect = { size: 3 | 5; alter: boolean };
export type FutureCounter = ResponseWindow & FutureEffect & { stage: "counter" };
export type ShuffleCounter = ResponseWindow & { stage: "counter"; shuffle: true };
export type SkipCounter = ResponseWindow & { stage: "counter" } & (
    | { skip: "one" | "all" | "reverse" | "attack" | "drawBottom" }
    | { skip: "targetedAttack"; target: string }
  );
export type Future = FutureEffect & { request: string; types: number[] };
export type Move =
  | { type: "copy"; card: number; source: number; turn: string; target?: string }
  | { type: "blind"; card: number; turn: string; target: string }
  | { type: "drawBottom"; card: number; turn: string }
  | { type: "attack"; card: number; turn: string }
  | { type: "targetedAttack"; card: number; turn: string; target: string }
  | { type: "reverse"; card: number; turn: string }
  | { type: "skip"; card: number; turn: string }
  | { type: "shuffle"; card: number; turn: string }
  | { type: "future"; card: number; turn: string }
  | { type: "closeFuture"; request: string; order?: number[] }
  | { type: "favor"; card: number; target: string; turn: string }
  | { type: "nope" | "give"; card: number; request: string }
  | { type: "five"; cards: number[]; turn: string }
  | { type: "reclaim"; request: string; card: number }
  | { type: "pair"; cards: [number, number] }
  | { type: "triple"; cards: [number, number, number] }
  | { type: "nameCard"; request: string; kind: number }
  | { type: "target"; request: string; player: string }
  | { type: "pick"; request: string; option: string }
  | { type: "draw"; turn: string }
  | { type: "play"; card: number }
  | { type: "place"; turn: string; position: number };
export type Transfer = {
  favor?: boolean;
  request: string;
  from: string | null;
  to: string;
  option?: string;
  card?: number;
};
export type MatchView = {
  turnClock?: { durationMs: number; until: number } | { pausedMs: number };
  hand: number[];
  counts: Record<string, number>;
  blinded: string[];
  blindCounter?: BlindCounter;
  discard: number[];
  copySource?: number;
  remaining: number;
  current: string;
  turnsLeft: number;
  direction: 1 | -1;
  turn: string;
  winner?: string;
  drawn?: number;
  placing?: boolean;
  deadline?: number;
  steal?: {
    request: string;
    actor: string;
    target?: string;
    discardChoices?: number[];
    options?: string[];
    types?: number[];
    deadline: number;
  };
  favor?: Favor;
  futureCounter?: FutureCounter;
  shuffleCounter?: ShuffleCounter;
  skipCounter?: SkipCounter;
  shuffleId?: string;
  future?: Future;
  transfer?: Transfer;
  miss?: { request: string; from: string; kind?: number };
};
