import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Link2,
  Play,
  RotateCw,
  Send,
  UserMinus,
  Users,
} from "lucide-react";
import { deckInfo, type Command, type Result, type Snapshot, type Profile } from "../../rooms";
import { command, socket, parseInvite, roomPath, rememberSeat, resumeToken } from "../online";
import { DeckEditor } from "./DeckEditor";

export function WaitingRoom({ profile }: { profile: Profile }) {
  const [invite] = useState(() => parseInvite(location.href));
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [gate, setGate] = useState<Result>({});
  const [messages, setMessages] = useState<string[]>([]);
  const stopped = useRef(false);
  const [offlineSince, setOfflineSince] = useState<number>();
  const [initial] = useState(profile);
  const enter = useCallback(
    (password?: string, guest = initial) => {
      if (!invite) {
        setGate({ error: "Mã phòng không hợp lệ" });
        return;
      }
      const token = resumeToken(invite.code);
      command(
        token
          ? { type: "resume", code: invite.code, token }
          : {
              type: "join",
              profile: guest,
              code: invite.code,
              ticket: password ? "" : invite.ticket,
              password,
            },
        (result) => {
          if (result.expired) stopped.current = true;
          if (socket().connected) setOfflineSince(undefined);
          if (result.error || result.locked) setSnapshot(undefined);
          setGate(result);
        },
      );
    },
    [initial, invite],
  );
  useEffect(() => {
    const client = socket();
    const join = () => {
      if (!stopped.current) enter();
    };
    const clear = (error: string) => {
      setSnapshot(undefined);
      setMessages([]);
      setGate({ error });
    };
    const offline = () => {
      if (stopped.current) return;
      setSnapshot(undefined);
      setOfflineSince((previous) => previous ?? Date.now());
    };
    const stop = (reason: string) => {
      stopped.current = true;
      rememberSeat();
      setOfflineSince(undefined);
      clear(reason);
    };
    const kicked = () => stop("Bạn đã được mời ra khỏi phòng.");
    const moved = () => stop("Bạn đang chơi ở tab khác.");
    const state = (next: Snapshot) => {
      if (next.room.code === invite?.code) {
        setOfflineSince(undefined);
        setSnapshot(next);
      }
    };
    const message = (text: string) => setMessages((old) => [...old.slice(-99), text]);
    client
      .on("state", state)
      .on("message", message)
      .on("kicked", kicked)
      .on("moved", moved)
      .on("disconnect", offline)
      .on("connect_error", offline);
    if (client.connected) join();
    client.on("connect", join);
    return () => {
      // Next.js may retain this route when navigating back to the lobby.
      clear("");
      client
        .off("state", state)
        .off("message", message)
        .off("kicked", kicked)
        .off("moved", moved)
        .off("disconnect", offline)
        .off("connect_error", offline)
        .off("connect", join);
    };
  }, [invite, enter]);
  if (snapshot) return <RoomView snapshot={snapshot} messages={messages} />;
  return (
    <div className="arena gate" role="main">
      <Link className="back" href="/lobby">
        <ArrowLeft />
        Về sảnh
      </Link>
      <div className="paper">
        {offlineSince ? (
          <>
            <h2>Đang kết nối lại…</h2>
            <p role="status">Mất kết nối với máy chủ. Đang tự động thử lại.</p>
            {invite && resumeToken(invite.code) && (
              <Countdown until={offlineSince + 60000} from={offlineSince} local />
            )}
          </>
        ) : (
          <>
            <h2>{gate.locked ? "Phòng riêng tư" : gate.error || "Đang vào phòng…"}</h2>
            {gate.locked ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  enter(String(new FormData(e.currentTarget).get("password")), profile);
                }}
              >
                <label>
                  Mật khẩu phòng
                  <input type="password" name="password" maxLength={128} autoComplete="off" required />
                </label>
                {gate.error && <p role="alert">{gate.error}</p>}
                <button className="action yellow">Tham gia</button>
              </form>
            ) : (
              gate.error && <p>Chọn phòng khác trong sảnh hoặc kiểm tra lại mã mời nhé!</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
function Countdown({ until, from, local = false }: { until: number; from: number; local?: boolean }) {
  const [end] = useState(() => (local ? until : Date.now() + until - from));
  const [seconds, setSeconds] = useState(() => Math.max(0, Math.ceil((end - Date.now()) / 1000)));
  useEffect(() => {
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSeconds(left);
      if (!left) clearInterval(timer);
    }, 250);
    return () => clearInterval(timer);
  }, [end]);
  return (
    <span>
      {local
        ? seconds
          ? "Giữ chỗ khoảng " + seconds + " giây"
          : "Đang kiểm tra phiên…"
        : "Mất kết nối · " + seconds + "s"}
    </span>
  );
}
const reactions = ["😻", "😹", "🙀", "😼", "❤️"];
function RoomView({ snapshot, messages }: { snapshot: Snapshot; messages: string[] }) {
  const { room, ticket } = snapshot;
  const id = snapshot.selfId;
  const [notice, setNotice] = useState("");
  const transition = useRef<HTMLDialogElement>(null);
  const chat = useRef<HTMLDivElement>(null);
  const host = room.hostId === id;
  const self = room.players.find((p) => p.id === id)!;
  const ready = room.players.filter((p) => p.id !== room.hostId && p.ready).length;
  const count = room.players.length;
  const { error } = deckInfo(room);
  const canStart =
    !room.playing &&
    count >= 2 &&
    !room.players.some((p) => p.offlineUntil) &&
    ready === count - 1 &&
    !error;

  useEffect(() => {
    if (chat.current) chat.current.scrollTop = chat.current.scrollHeight;
  }, [messages]);
  useEffect(() => {
    if (room.playing) transition.current?.showModal();
  }, [room.playing]);
  function act(data: Command, success = "") {
    command(data, ({ error }) => setNotice(error || success));
  }
  function leave() {
    command({ type: "leave" }, () => location.replace("/lobby"));
  }
  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      setNotice("Đã sao chép " + label);
    } catch {
      setNotice(value);
    }
  }
  function send(text: string) {
    if (text.trim()) act({ type: "chat", text });
  }
  return (
    <div className="arena waiting" role="main">
      <div className="arena-top">
        <button className="back" onClick={leave}>
          <ArrowLeft />
          Rời phòng
        </button>
        <span className="demo">
          {room.access}
          {room.playing ? " · Đang chơi" : ""}
        </span>
      </div>
      <div className="room-head">
        <h2>{room.name}</h2>
        <button
          className="tool"
          aria-label="Sao chép mã phòng"
          onClick={() => copy(room.code, "mã phòng")}
        >
          {room.code} <Copy />
        </button>
        {host && !room.playing && (
          <>
            <button
              className="tool"
              onClick={() => copy(location.origin + roomPath(room.code, ticket), "link mời")}
            >
              <Link2 />
              Sao chép link mời
            </button>
            <button
              className="tool"
              onClick={() => {
                act({ type: "rotate" }, "Đã đổi link. Link cũ hết hiệu lực.");
              }}
            >
              <RotateCw />
              Đổi link
            </button>
          </>
        )}
      </div>
      {notice && (
        <p className="copy-note" role="status">
          {notice}
        </p>
      )}
      <div className="waiting-grid">
        <div className="paper team">
          <div className="list-title">
            <h3>
              <Users /> Người chơi
            </h3>
            <span>
              {count}/{room.capacity}
            </span>
          </div>
          <div className="players">
            {Array.from({ length: room.capacity }, (_, i) => {
              const player = room.players[i];
              if (!player)
                return (
                  <div className="slot vacant" key={i}>
                    <button
                      onClick={() =>
                        copy(
                          host ? location.origin + roomPath(room.code, ticket) : room.code,
                          host ? "link mời" : "mã phòng",
                        )
                      }
                    >
                      <Link2 />
                      Mời bạn
                    </button>
                  </div>
                );
              const person = player;
              return (
                <div className={"slot tone-" + person.cat} key={player.id}>
                  {host && !room.playing && player.id !== room.hostId && (
                    <button
                      className="kick"
                      aria-label={"Mời " + player.name + " ra khỏi phòng"}
                      onClick={() => {
                        act(
                          { type: "kick", id: player.id },
                          "Đã mời người chơi ra. Link mời cũ đã hết hiệu lực.",
                        );
                      }}
                    >
                      <UserMinus />
                    </button>
                  )}
                  <Image
                    width={105}
                    height={105}
                    alt=""
                    src={`/assets/avatars/meo-${person.cat}.webp`}
                  />
                  <b>
                    {person.name}
                    {player.id === id && " (Bạn)"}
                  </b>
                  <span>
                    {player.id === room.hostId ? (
                      <>
                        <Crown fill="#ffda2d" /> Chủ phòng
                      </>
                    ) : player.offlineUntil ? null : player.ready ? (
                      <>
                        <Check /> Sẵn sàng
                      </>
                    ) : (
                      "Đang chờ"
                    )}
                  </span>
                  {player.offlineUntil && (
                    <Countdown
                      key={player.offlineUntil}
                      until={player.offlineUntil}
                      from={snapshot.serverTime}
                    />
                  )}
                </div>
              );
            })}
          </div>
          <DeckEditor
            room={room}
            update={({ deck, custom }) => act({ type: "deck", deck, custom })}
            host={host && !room.playing}
          />
          <div className="start-row">
            <b>
              {ready}/{count - 1} sẵn sàng
            </b>
            {host ? (
              <button
                className="action yellow"
                disabled={!canStart}
                onClick={() => {
                  act({ type: "start" });
                }}
              >
                <Play />
                Bắt đầu
              </button>
            ) : (
              <button
                className="action green"
                disabled={room.playing}
                onClick={() => act({ type: "ready", ready: !self.ready })}
              >
                {self.ready ? "Hủy sẵn sàng" : "Sẵn sàng"}
              </button>
            )}
          </div>
        </div>
        <div className="paper chat">
          <h3>Trò chuyện</h3>
          <div className="messages" ref={chat} role="log">
            {!messages.length && <p>Gửi lời chào đến hội mèo!</p>}
            {messages.map((text, i) => (
              <p key={i}>{text}</p>
            ))}
          </div>
          <div className="reactions">
            {reactions.map((icon) => (
              <button key={icon} onClick={() => send(icon)}>
                {icon}
              </button>
            ))}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              send(String(new FormData(event.currentTarget).get("message")));
              event.currentTarget.reset();
            }}
          >
            <input
              name="message"
              placeholder="Nhập tin nhắn…"
              aria-label="Tin nhắn"
              maxLength={200}
              required
            />
            <button className="tool" aria-label="Gửi">
              <Send />
            </button>
          </form>
        </div>
      </div>
      <dialog ref={transition} className="curtain" aria-label="Bắt đầu trận">
        <div className="paper">
          <Image src="/assets/mascots/hero.webp" alt="" width={210} height={210} />
          <h2>Hội mèo đã sẵn sàng!</h2>
          <p>Trận đã bắt đầu. Bàn chơi sẽ mở ở giai đoạn sau.</p>
          <button className="action yellow" onClick={() => transition.current?.close()}>
            Xem phòng
          </button>
        </div>
      </dialog>
    </div>
  );
}
