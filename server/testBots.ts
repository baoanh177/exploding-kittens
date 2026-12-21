import { randomInt, randomUUID } from "node:crypto";
import { cats, type Cat, type Player, type Room } from "../src/rooms";
import type { Move } from "../src/match";
import type { Match } from "./match";

export function makeBot(room: Room): Player {
  let n = 1;
  while (room.players.some((p) => p.name === "Bot " + n)) n++;
  const avatars = Object.keys(cats) as Cat[];
  return {
    id: randomUUID(),
    name: "Bot " + n,
    cat: avatars[n % avatars.length],
    ready: true,
    bot: true,
  };
}

// A test seat uses the same private view and commands as a connected player.
export function botAction(room: Room, match: Match) {
  if (match.winner || !room.players.some((p) => !p.bot)) return;
  const id = match.favor?.stage === "give" ? match.favor.target : match.current;
  if (!room.players.some((p) => p.id === id && p.bot)) return;
  const {
    favor,
    hand,
    turn,
    placing,
    remaining,
    steal,
    future,
    futureCounter,
    shuffleCounter,
    skipCounter,
    blindCounter,
  } = match.view(id);
  if (steal || future || futureCounter || shuffleCounter || skipCounter || blindCounter) return;
  let move: Move;
  if (favor) {
    if (favor.stage !== "give" || !hand.length) return;
    move = { type: "give", request: favor.request, card: hand[randomInt(hand.length)] };
  } else if (placing) {
    move = { type: "place", turn, position: randomInt(remaining + 1) };
  } else {
    if (!remaining) return;
    move = { type: "draw", turn };
  }
  return { id, move, key: favor?.request ?? turn + move.type };
}
