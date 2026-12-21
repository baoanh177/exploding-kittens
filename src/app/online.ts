import { io, type Socket } from "socket.io-client";
import type { Command, Events, Requests, Result } from "../rooms";

// Share an opaque credential across tabs, never the visible nickname or avatar.
let browserKey: string | undefined;
function getBrowserKey() {
  if (browserKey) return browserKey;
  const fresh = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(32)), (v) => v.toString(16).padStart(2, "0")).join(
      "",
    );
  try {
    const saved = localStorage.getItem("meo-guest-key");
    if (saved && /^[a-f0-9]{64}$/.test(saved)) return (browserKey = saved);
    browserKey = fresh();
    localStorage.setItem("meo-guest-key", browserKey);
  } catch {
    browserKey ??= fresh();
  }
  return browserKey;
}

let connection: Socket<Events, Requests> | undefined;
export function socket() {
  if (!connection) {
    const endpoint = new URL(location.origin);
    endpoint.port = "3001";
    connection = io(process.env.NEXT_PUBLIC_ROOM_SERVER || endpoint.origin, {
      transports: ["websocket"],
      auth: (send) => {
        const identify = () => send({ guestKey: getBrowserKey() });
        if (navigator.locks) void navigator.locks.request("meo-guest-key", identify).catch(identify);
        else identify();
      },
    });
    window.addEventListener("offline", () => connection?.io.engine?.close());
    window.addEventListener("online", () => connection?.connect());
  }
  return connection;
}
// The server gives only this tab the credential for its seat.
type Seat = { code: string; token: string };
const seatKey = "meo-seat";
let seat: Seat | undefined;
export function resumeToken(code: string) {
  try {
    seat ??= JSON.parse(sessionStorage.getItem(seatKey) || "null");
  } catch {
    /* Storage may be disabled. */
  }
  return seat?.code === code ? seat.token : undefined;
}
export function rememberSeat(next?: Seat) {
  seat = next;
  try {
    if (next) sessionStorage.setItem(seatKey, JSON.stringify(next));
    else sessionStorage.removeItem(seatKey);
  } catch {
    /* In-memory recovery still works until reload. */
  }
}
export const lost = "Mất kết nối với máy chủ. Vui lòng thử lại.";
export function command(data: Command, done: (result: Result) => void = () => {}) {
  const client = socket();
  if (data.type === "leave" && client.connected) rememberSeat();
  if (!client.connected) {
    done({ error: lost });
    return;
  }
  client.timeout(6000).emit("command", data, (err, result) => {
    if (err) return done({ error: lost });
    if (result.code && result.token) rememberSeat({ code: result.code, token: result.token });
    if (result.expired) rememberSeat();
    done(result);
  });
}

export function parseInvite(raw: string) {
  const text = raw.trim();
  if (/^[a-z0-9]{6}$/i.test(text)) return { code: text.toUpperCase(), ticket: "" };
  try {
    const url = new URL(text, location.origin);
    if (url.origin !== location.origin) return null;
    const code = url.pathname.match(/^\/room\/([a-z0-9]{6})\/?$/i)?.[1] ?? url.searchParams.get("room");
    if (code && /^[a-z0-9]{6}$/i.test(code))
      return { code: code.toUpperCase(), ticket: url.searchParams.get("invite") || "" };
  } catch {
    return null;
  }
  return null;
}

export function roomPath(code: string, ticket = "") {
  return "/room/" + code + (ticket ? "?invite=" + encodeURIComponent(ticket) : "");
}

export function previewMove(
  data: import("../match").Move | { type: "reset" },
  done: (result: Result) => void = () => {},
) {
  const client = socket();
  if (!client.connected) return done({ error: lost });
  client.timeout(6000).emit("preview", data, (err, result) => done(err ? { error: lost } : result));
}
