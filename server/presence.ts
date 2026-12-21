import type { Room } from "../src/rooms";

export const graceMs = 60_000;
export type Presence = { room: Room; emptyUntil?: number };

export function disconnect({ room }: Presence, id: string, now: number) {
  const player = room.players.find((p) => p.id === id);
  if (!player || player.offlineUntil !== undefined) return;
  player.offlineUntil = now + graceMs;
  player.ready = false;
}

// Evaluate deadlines on incoming requests too, even when the timer callback is delayed.
export function reconcile(session: Presence, now: number) {
  const { room } = session;
  const expired = room.players.filter((p) => p.offlineUntil !== undefined && p.offlineUntil <= now);
  if (expired.length) room.players = room.players.filter((p) => !expired.includes(p));
  if (room.players.length && room.players.every((p) => p.bot)) room.players = [];
  const firstOnline = room.players.find((p) => !p.bot && p.offlineUntil === undefined);
  const previous = room.hostId;
  if (!room.players.some((p) => p.id === previous)) {
    room.hostId = firstOnline?.id;
    if (firstOnline) firstOnline.ready = false;
  }
  if (firstOnline) delete session.emptyUntil;
  else session.emptyUntil ??= now + graceMs;
  const deadlines = room.players.flatMap((p) => (p.offlineUntil === undefined ? [] : [p.offlineUntil]));
  if (session.emptyUntil !== undefined) deadlines.push(session.emptyUntil);
  return {
    expired,
    hostChanged: previous !== room.hostId,
    remove: session.emptyUntil !== undefined && now >= session.emptyUntil,
    next: Math.min(...deadlines),
  };
}
