import { createServer } from "node:http";
import { randomBytes, createHmac } from "node:crypto";
import { disconnect, reconcile, type Presence } from "./presence";
import express from "express";
import { Server, type Socket } from "socket.io";
import {
  access,
  cards,
  capacities,
  availableCard,
  maxDeckSize,
  cats,
  deckInfo,
  decks,
  type Profile,
  type Events,
  type Requests,
  type Command,
  type Result,
  type Listing,
} from "../src/rooms";

const app = express();
app.get("/health", (_req, res) => res.json({ ok: true }));
const http = createServer(app);
const io = new Server<Requests, Events>(http, {
  maxHttpBufferSize: 8192,
  allowRequest(req, callback) {
    const { origin, host } = req.headers;
    try {
      callback(
        null,
        !origin ||
          origin === process.env.CLIENT_ORIGIN ||
          new URL(origin).hostname === new URL("http://" + host).hostname,
      );
    } catch {
      callback(null, false);
    }
  },
});
type Client = Socket<Requests, Events>;
type Session = Presence & {
  ticket: string;
  password: string;
  tokens: Map<string, string>;
  guests: Map<string, string>;
  timer?: NodeJS.Timeout;
};
const rooms = new Map<string, Session>();
const membership = new Map<Client, { session: Session; id: string }>();
const connections = new Map<string, Client>();
const key = randomBytes(32);
const digest = (password: string) => createHmac("sha256", key).update(password).digest("hex");
const ticket = () => randomBytes(24).toString("hex");
const valid = (value: string, max: number) =>
  typeof value === "string" && !!value.trim() && value.length <= max;
function profile(value: Profile) {
  if (!valid(value?.name, 20) || typeof value.cat !== "string" || !Object.hasOwn(cats, value.cat))
    return;
  return { name: value.name.trim(), cat: value.cat };
}
function listings(): Listing[] {
  const result: Listing[] = [];
  for (const { room } of rooms.values()) {
    const { code, name, capacity, players, access, deck, playing } = room;
    if (access === "Công khai") {
      const owner = players.find((p) => p.id === room.hostId) ?? {
        name: "Đang chờ",
        cat: "cam" as const,
      };
      result.push({
        code,
        name,
        capacity,
        deck,
        playing,
        count: players.length,
        owner: { name: owner.name, cat: owner.cat },
      });
    }
  }
  return result;
}
function publish(session: Session, refresh = true) {
  const { room, ticket } = session;
  const serverTime = Date.now();
  for (const { id } of room.players) {
    connections
      .get(id)
      ?.emit("state", { room, selfId: id, serverTime, ticket: id === room.hostId ? ticket : undefined });
  }
  if (refresh && room.access === "Công khai") io.to("lobby").emit("rooms", listings());
}

function synchronize(session: Session, changed = true) {
  const { room } = session;
  if (rooms.get(room.code) !== session) return;
  const { expired, hostChanged, remove, next } = reconcile(session, Date.now());
  if (room.custom && (changed || expired.length)) {
    room.custom = room.custom.map((count, i) =>
      i === 0 ? Math.max(1, room.players.length - 1) : availableCard(i, room.players.length) ? count : 0,
    );
  }
  for (const player of expired) {
    session.tokens.delete(player.id);
    session.guests.delete(player.id);
  }
  if (hostChanged) session.ticket = ticket();
  if (remove) rooms.delete(room.code);
  if (changed || expired.length || hostChanged || remove) {
    clearTimeout(session.timer);
    if (!remove && Number.isFinite(next))
      session.timer = setTimeout(() => synchronize(session), Math.max(0, next - Date.now()));
    publish(session);
  }
  return remove ? undefined : session;
}
function attach(client: Client, session: Session, id: string): Result {
  const old = connections.get(id);
  if (old && old !== client) {
    membership.delete(old);
    old.emit("moved");
  }
  connections.set(id, client);
  membership.set(client, { session, id });
  const player = session.room.players.find((p) => p.id === id)!;
  if (old && old !== client) player.ready = false;
  delete player.offlineUntil;
  synchronize(session);
  return { code: session.room.code, token: session.tokens.get(id) };
}
function leave(session: Session, id: string) {
  const client = connections.get(id);
  if (client) membership.delete(client);
  connections.delete(id);
  session.tokens.delete(id);
  session.guests.delete(id);
  session.room.players = session.room.players.filter((player) => player.id !== id);
  synchronize(session);
  return client;
}
const invalid = { error: "Yêu cầu không hợp lệ." };
const denied = { error: "Bạn không có quyền thực hiện thao tác này." };
function execute(client: Client, data: Command): Result {
  if (!data || typeof data !== "object") return invalid;
  const rawKey = client.handshake.auth?.guestKey;
  const guestKey =
    typeof rawKey === "string" && /^[a-f0-9]{64}$/.test(rawKey) ? digest(rawKey) : undefined;
  const member = membership.get(client);
  const current = member && synchronize(member.session, false);
  if (data.type === "leave") {
    if (current && member) leave(current, member.id);
    return {};
  }
  if (data.type === "resume") {
    const found = rooms.get(data.code);
    const session = found && synchronize(found, false);
    const player = session?.room.players.find(
      (p) => session.tokens.get(p.id) === data.token && typeof data.token === "string",
    );
    if (!session || !player) return { expired: true, error: "Phiên đã hết hạn hoặc bạn đã rời phòng." };
    if (member && member.id !== player.id) return denied;
    return attach(client, session, player.id);
  }
  if (data.type === "create" || data.type === "join") {
    const guest = profile(data.profile);
    if (!guest) return invalid;
    if (current) {
      if (data.type === "join" && current.room.code === data.code) {
        publish(current, false);
        return { code: current.room.code, token: current.tokens.get(member!.id) };
      }
      return { error: "Hãy rời phòng hiện tại trước." };
    }
    let session: Session;
    if (data.type === "create") {
      const { capacity, access: kind, name, password } = data;
      if (
        !valid(name, 36) ||
        !access.includes(kind) ||
        !capacities.includes(capacity) ||
        (kind === "Riêng tư" && !valid(password, 128))
      )
        return invalid;
      let code: string;
      do {
        code = randomBytes(3).toString("hex").toUpperCase();
      } while (rooms.has(code));
      session = {
        room: { code, name: name.trim(), access: kind, capacity, deck: "Classic", players: [] },
        ticket: ticket(),
        tokens: new Map(),
        guests: new Map(),
        password: kind === "Riêng tư" ? digest(password) : "",
      };
      rooms.set(code, session);
    } else {
      const target = rooms.get(data.code);
      const found = target && synchronize(target, false);
      if (!found) return { error: "Không tìm thấy phòng" };
      const { room } = found;
      // A returning browser owns its existing seat even in a full or started room.
      const existing = guestKey && room.players.find((p) => found.guests.get(p.id) === guestKey);
      if (existing) return attach(client, found, existing.id);
      if (room.playing) return { error: "Phòng đang chơi" };
      if (room.players.length >= room.capacity) return { error: "Phòng đã đầy" };
      if (data.ticket && data.ticket !== found.ticket)
        return { error: "Link mời đã hết hiệu lực", locked: !!found.password };
      if (found.password && data.ticket !== found.ticket) {
        if (data.password === undefined) return { locked: true };
        if (!valid(data.password, 128) || digest(data.password) !== found.password)
          return { error: "Mật khẩu chưa đúng. Thử lại nhé!", locked: true };
      }
      session = found;
    }
    const id = randomBytes(12).toString("hex");
    session.room.players.push({ ...guest, id, ready: false });
    if (guestKey) session.guests.set(id, guestKey);
    session.tokens.set(id, ticket());
    return attach(client, session, id);
  }
  if (!current || !member) return denied;
  const id = member.id;
  const { room } = current;
  const self = room.players.find((p) => p.id === id)!;
  const host = id === room.hostId;
  if (data.type === "chat") {
    if (!valid(data.text, 200)) return invalid;
    for (const p of room.players)
      connections.get(p.id)?.emit("message", self.name + " · " + data.text.trim());
    return {};
  }
  if (data.type === "profile") {
    const next = profile(data.profile);
    if (!next) return invalid;
    Object.assign(self, next);
    publish(current, host);
    return {};
  }
  if (room.playing) return { error: "Trận đã bắt đầu." };
  if (data.type === "ready") {
    if (host || typeof data.ready !== "boolean") return denied;
    self.ready = data.ready;
    publish(current, false);
    return {};
  }
  if (!host) return denied;
  switch (data.type) {
    case "kick":
      if (data.id === id || !room.players.some((p) => p.id === data.id)) return invalid;
      current.ticket = ticket();
      leave(current, data.id)?.emit("kicked");
      return {};
    case "rotate":
      current.ticket = ticket();
      publish(current, false);
      return {};
    case "deck": {
      const { deck, custom } = data;
      if (!decks.includes(deck)) return invalid;
      if (deck === "Custom") {
        if (
          !Array.isArray(custom) ||
          custom.length !== cards.length ||
          custom.some(
            (v, i) =>
              !Number.isInteger(v) ||
              v < 0 ||
              v > (i < 2 ? maxDeckSize : 10) ||
              (v > 0 && !availableCard(i, room.players.length)),
          )
        )
          return invalid;
        room.custom = [Math.max(1, room.players.length - 1), ...custom.slice(1)];
      } else delete room.custom;
      room.deck = deck;
      break;
    }
    case "start": {
      if (
        !capacities.includes(room.players.length) ||
        room.players.some((p) => p.offlineUntil !== undefined || (p.id !== room.hostId && !p.ready))
      )
        return { error: "Chưa đủ người sẵn sàng." };
      const { error } = deckInfo(room);
      if (error) return { error };
      room.playing = true;
      break;
    }
    default:
      return invalid;
  }
  publish(current);
  return {};
}
io.on("connection", (client) => {
  client.on("watch", (enabled) => {
    if (enabled === true) {
      client.join("lobby");
      client.emit("rooms", listings());
    } else client.leave("lobby");
  });
  client.on("command", (data, reply) => {
    if (typeof reply === "function") reply(execute(client, data));
  });
  client.on("disconnect", () => {
    const member = membership.get(client);
    if (!member) return;
    membership.delete(client);
    connections.delete(member.id);
    disconnect(member.session, member.id, Date.now());
    synchronize(member.session);
  });
});
http.listen(Number(process.env.ROOM_PORT || 3001), () => console.log("Mèo Lổ online", http.address()));
