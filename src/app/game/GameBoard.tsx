"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, useLayoutEffect } from "react";
import {
  CircleHelp,
  EyeOff,
  Copy,
  Layers,
  LogOut,
  MessageSquareMore,
  RotateCcw,
  Settings,
  X,
} from "lucide-react";
import type { Player, Snapshot } from "../../rooms";
import { Chat } from "../room/Chat";
import { Rules } from "../rooms";
import { BlindHand, PlayerHand, slideBottomCard } from "./PlayerHand";
import { back, face, src } from "./sampleCards";
import "./board.css";

import { command, previewMove } from "../online";
import {
  cardAction,
  normalCat,
  feralCat,
  validMatchingCombo,
  kind,
  validFive,
  type Move,
} from "../../match";
import { FutureModal } from "./FutureModal";
import { FavorModal } from "./FavorModal";
import { PlayerAvatar, Modal, Clock } from "./BoardParts";
import { CardStealModal } from "./CardStealModal";
import { ReverseEffect } from "./ReverseEffect";
import { TurnTimer } from "./TurnTimer";
type Flight = {
  id: number;
  from: DOMRect;
  to: DOMRect;
  drop?: { clientX: number; clientY: number };
};

function PlayedCard({ flight, land }: { flight: Flight; land: () => void }) {
  const { id, from, to, drop } = flight;
  const dx = (drop?.clientX ?? from.left + from.width / 2) - (to.left + to.width / 2);
  const dy = (drop?.clientY ?? from.top + from.height / 2) - (to.top + to.height / 2);
  const lift = Math.min(from.height * 0.45, Math.hypot(dx, dy) * 0.3);
  const scale = from.width / to.width;
  return (
    <motion.span
      aria-hidden="true"
      className="played-flight"
      style={{ left: to.left, top: to.top, width: to.width, height: to.height }}
      initial={{ x: dx, y: dy, scaleX: scale, scaleY: from.height / to.height, rotate: 0 }}
      animate={{
        x: [dx, dx * 0.48, 0, 0],
        y: [dy, dy * 0.48 - lift, 0, 0],
        rotate: [0, dx > 0 ? -8 : 8, -2, 0],
        scaleX: [scale, Math.max(scale, 1) * 1.09, 0.96, 1],
        scaleY: [from.height / to.height, Math.max(scale, 1) * 1.16, 0.96, 1],
      }}
      transition={{
        duration: drop ? 0.28 : 0.44,
        times: [0, 0.42, 0.83, 1],
        ease: ["easeOut", "easeIn", "easeOut"],
      }}
      onAnimationComplete={land}
    >
      <Image unoptimized src={src(id)} width={180} height={250} alt="" />
    </motion.span>
  );
}
type Props = {
  snapshot: Snapshot;
  messages: string[];
  send: (text: string) => void;
  leave: () => void;
  preview?: boolean;
};
type Panel = "Trò chuyện" | "Cài đặt" | "Cách chơi" | "Rời phòng" | "Bài đã đánh";

function Seat({
  player,
  blind,
  count,
  local = false,
  timer,
  choose,
}: {
  player: Player;
  blind: boolean;
  count?: number;
  local?: boolean;
  timer?: React.ReactNode;
  choose?: () => void;
}) {
  return (
    <div
      data-seat={player.id}
      className={
        "board-seat" +
        (local ? " myself" : "") +
        (choose ? " targetable" : "") +
        (count === undefined ? " eliminated" : "")
      }
      title={player.name}
    >
      {choose && (
        <button className="choose-target" aria-label={"Chọn " + player.name} onClick={choose} />
      )}
      <div className="portrait">
        <PlayerAvatar player={player} />
        {timer}
        {blind && (
          <span
            className="blind-mark"
            role="img"
            aria-label="Bịt mắt"
            title={timer ? "Đang bị bịt mắt" : "Bịt mắt trong lượt kế tiếp"}
          >
            <EyeOff />
          </span>
        )}
        <b>{player.name}</b>
      </div>
      {!local && (
        <div className="held" aria-label={(count ?? 0) + " lá bài"}>
          <Image src={back} width={48} height={72} alt="" />
          <b>{count ?? 0}</b>
        </div>
      )}
      {player.offlineUntil && <small>Mất kết nối</small>}
    </div>
  );
}

export function GameBoard(props: Props) {
  if (!props.snapshot.game) return <p role="status">Đang chờ dữ liệu ván chơi…</p>;
  return <Board {...props} />;
}
function ShuffleEffect({ quiet }: { quiet: boolean }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 1400);
    return () => clearTimeout(timer);
  }, []);
  if (!visible) return null;
  return (
    <span className="shuffle-effect" role="status">
      {!quiet &&
        [-1, 1].map((side) => (
          <motion.span
            key={side}
            animate={{
              x: ["0%", side * 48 + "%", "0%", side * 35 + "%", "0%"],
              y: ["0%", "-16%", "-3%", "-11%", "0%"],
              rotate: [0, side * 15, 0, side * 10, 0],
              opacity: [1, 1, 1, 1, 0],
            }}
            transition={{ duration: 0.85, ease: "easeInOut", delay: side === 1 ? 0.09 : 0 }}
          >
            <Image unoptimized src={back} alt="" width={240} height={360} draggable={false} />
          </motion.span>
        ))}
      <b>Đã xáo bài</b>
    </span>
  );
}
function FavorReceipt({ received, id }: { received: boolean; id: number }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 2800);
    return () => clearTimeout(timer);
  }, []);
  return visible ? (
    <div className="favor-receipt" role="status">
      {received ? "Đã nhận " : "Đã đưa "}
      {face(id)[1]}
    </div>
  ) : null;
}
function Board({ snapshot, messages, send, leave, preview = false }: Props) {
  const { room, selfId } = snapshot;
  const me = room.players.find((p) => p.id === selfId)!;
  const seat = room.players.indexOf(me);
  const others = preview
    ? room.players.filter((p) => p.id !== selfId)
    : [...room.players.slice(seat + 1), ...room.players.slice(0, seat)];
  const top = others.length === 4 ? 2 : Math.min(3, others.length);
  const split = top + Math.floor((others.length - top) / 2);
  // From the local seat, clockwise goes up the left side, across the top and down the right.
  // Keep seats fixed when direction changes and preserve the sample board's named positions.
  const west = preview ? others.slice(top, split) : others.slice(0, split - top).reverse();
  const north = preview ? others.slice(0, top) : others.slice(split - top, split);
  const game = snapshot.game!;
  const { hand, discard, remaining, steal, favor, transfer, miss, drawn = null } = game;
  const {
    futureCounter,
    future,
    shuffleCounter,
    shuffleId,
    skipCounter,
    blindCounter,
    blinded = [],
  } = game;
  const [initialShuffle] = useState(shuffleId);
  const response = blindCounter ?? skipCounter ?? shuffleCounter ?? futureCounter ?? favor;
  const turnTimer = !game.winner && (
    <TurnTimer
      key={game.turn}
      clock={game.turnClock}
      turnsLeft={game.turnsLeft}
      now={snapshot.serverTime}
      name={room.players.find((p) => p.id === game.current)?.name ?? ""}
    />
  );
  const [picked, setPicked] = useState<number[]>([]);
  const selection = picked.filter((id) => hand.includes(id));
  const [selected = null, second, third] = selection;
  const copying = selected !== null && kind(selected) === 15 && selection.length === 1;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inFlight = useRef(false);
  const mine = game.current === selfId && !game.winner;
  const blind = mine && blinded.includes(selfId);
  if (blind && picked.length) setPicked([]);
  const [aim, setAim] = useState<{
    id: number;
    turn: string;
    type: "favor" | "targetedAttack" | "blind";
  }>();
  const asking =
    aim && aim.turn === game.turn && aim.id === selected && mine && !response && !future && !steal;
  const requester = room.players.find((p) => p.id === game.current);
  const giver = room.players.find((p) => p.id === favor?.target);
  const nope = hand.find((id) => kind(id) === 6);
  const gift =
    transfer?.favor && transfer.to === selfId && transfer.from && transfer.card !== undefined
      ? { request: transfer.request, card: transfer.card, from: transfer.from }
      : undefined;
  const choosing = mine && steal && !steal.target && !steal.discardChoices;
  const targeting = Boolean(asking || choosing);
  const felt = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (targeting) {
      felt.current?.querySelector<HTMLButtonElement>(".choose-target")?.focus({ preventScroll: true });
    }
  }, [targeting]);
  const targetId = steal?.target ?? miss?.from ?? (transfer?.to === selfId ? transfer.from : undefined);
  const victim = others.find((p) => p.id === targetId);
  const canAct = mine && !response && !future && !steal && !asking && !game.placing && !busy;
  const canPair = others.some((p) => game.counts[p.id] > 0);
  const hasOpponent = others.some((p) => game.counts[p.id] !== undefined);
  function canPlaySingle(id: number) {
    const source = kind(id) === 15 ? game.copySource : id;
    if (source === undefined) return false;
    switch (cardAction(source)) {
      case "favor":
        return canPair;
      case "targetedAttack":
      case "blind":
        return hasOpponent;
      case "shuffle":
      case "future":
      case "drawBottom":
        return remaining > 0;
      case undefined:
        return preview && kind(id) !== 15;
      default:
        return true;
    }
  }
  const attacked =
    skipCounter?.skip === "targetedAttack"
      ? room.players.find((p) => p.id === skipCounter.target)
      : undefined;
  const matching = validMatchingCombo(selection);
  const needsCat = selection.some(feralCat) && !selection.some(normalCat);
  // A real cat and a wild card can also be the start of five different types.
  const distinct = selection.length > 1 && new Set(selection.map(kind)).size === selection.length;
  const buildingFive = distinct && !matching;
  const canRecover = discard.some((id) => kind(id) !== 0);
  const fiveReady = validFive(selection) && canRecover;
  const [dragging, setDragging] = useState<number | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [quiet, setQuiet] = useState(false);
  const [read, setRead] = useState(messages.length);
  const [copied, setCopied] = useState(false);

  const pile = useRef<HTMLSpanElement>(null);
  const drawPile = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const bottomActor =
    skipCounter?.skip === "drawBottom" && !skipCounter.blocked ? game.current : undefined;
  const pendingDraw = useRef<{ id: string; count: number } | null>(null);
  useLayoutEffect(() => {
    const previous = pendingDraw.current;
    pendingDraw.current = bottomActor ? { id: bottomActor, count: game.counts[bottomActor] } : null;
    if (!previous || bottomActor || previous.id === selfId || quiet || reduced || !drawPile.current)
      return;
    if (game.counts[previous.id] !== previous.count + 1) return;
    const seat = felt.current?.querySelector(`[data-seat="${previous.id}"] .headshot`);
    if (seat) slideBottomCard(drawPile.current, seat.getBoundingClientRect());
  }, [bottomActor, game.counts, selfId, quiet, reduced]);
  const [flight, setFlight] = useState<Flight | null>(null);
  const topCard = discard.at(flight && discard.at(-1) === flight.id ? -2 : -1);
  const seen = useRef(transfer?.request);
  useLayoutEffect(() => {
    if (!transfer || transfer.request === seen.current) return;
    seen.current = transfer.request;
    if (transfer.to === selfId || quiet || reduced) return;
    const seat = (id: string) =>
      document.querySelector(`[data-seat="${id}"] .headshot`)?.getBoundingClientRect();
    const from = transfer.from === null ? pile.current?.getBoundingClientRect() : seat(transfer.from),
      to = seat(transfer.to);
    if (!from || !to) return;
    const flying = document.createElement("img");
    flying.src = back;
    flying.alt = "";
    flying.className = "played-flight";
    Object.assign(flying.style, { width: "min(9vw,80px)", left: "0", top: "0", translate: "-50% -50%" });
    const position = (r: DOMRect) => `translate(${r.left + r.width / 2}px,${r.top + r.height / 2}px)`;
    document.body.append(flying);
    const animation = flying.animate(
      [
        { transform: position(from) + " rotate(-8deg)", opacity: 1 },
        { transform: position(to) + " rotate(8deg)", opacity: 0.35 },
      ],
      { duration: 650, easing: "ease-in-out" },
    );
    animation.onfinish = () => flying.remove();
    return () => flying.remove();
  }, [transfer?.request, transfer, selfId, quiet, reduced]);
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        setQuiet(localStorage.getItem("meo-reduce") === "true");
      } catch {}
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);
  function close() {
    if (panel === "Trò chuyện") setRead(messages.length);
    setPanel(null);
  }
  function submit(data: Move, failed?: () => void) {
    if (inFlight.current) {
      failed?.();
      return;
    }
    inFlight.current = true;
    setBusy(true);
    setError("");
    const done = ({ error }: { error?: string }) => {
      inFlight.current = false;
      setBusy(false);
      if (error) {
        setError(error);
        failed?.();
      }
    };
    if (preview) previewMove(data, done);
    else command(data, done);
  }
  function select(id: number | null, browse = false) {
    setAim(undefined);
    if (id === null) {
      setPicked([]);
      return;
    }
    if (steal || response || future) return;
    if (browse || selected === null) {
      setPicked([id]);
      return;
    }
    if (selection.includes(id)) {
      setPicked(selection.filter((c) => c !== id));
      return;
    }
    const next = [...selection, id];
    if (validMatchingCombo(next) || (next.length === 2 && next.every(feralCat))) {
      setPicked(next);
      return;
    }
    if (
      matching &&
      selection.length === 3 &&
      ((feralCat(id) && selection.some(normalCat)) || selection.some((c) => kind(c) === kind(id)))
    )
      return;
    if (selection.length > 1 && !distinct) {
      setPicked([id]);
      return;
    }
    const same = selection.find((c) => kind(c) === kind(id));
    if (same !== undefined) setPicked(selection.map((c) => (c === same ? id : c)));
    else if (selection.length < 5) setPicked([...selection, id]);
  }
  function draw() {
    if (!remaining || !canAct) return;
    submit({ type: "draw", turn: game.turn });
    select(null);
  }
  function play(id: number, drop?: Flight["drop"]) {
    if (!hand.includes(id) || !canAct) return;
    setDragging(null);
    if (buildingFive) {
      if (fiveReady && selection.includes(id)) {
        submit({ type: "five", cards: selection, turn: game.turn });
        select(null);
      }
      return;
    }
    if (second !== undefined || normalCat(id) || feralCat(id)) {
      if (
        selected === null ||
        second === undefined ||
        !matching ||
        !canPair ||
        !selection.includes(id)
      ) {
        select(id);
        return;
      }
      submit(
        third === undefined
          ? { type: "pair", cards: [selected, second] }
          : { type: "triple", cards: [selected, second, third] },
      );
      return;
    }
    const source = kind(id) === 15 ? game.copySource : id;
    if (source === undefined || !canPlaySingle(id)) return;
    const action = cardAction(source);
    if (action === "favor" || action === "targetedAttack" || action === "blind") {
      setPicked([id]);
      setAim({ id, turn: game.turn, type: action });
      return;
    }
    animatePlay(id, drop);
    if (kind(id) === 15) submit({ type: "copy", source, card: id, turn: game.turn });
    else if (action) submit({ type: action, card: id, turn: game.turn });
    else submit({ type: "play", card: id });
    select(null);
  }
  function animatePlay(id: number, drop?: Flight["drop"]) {
    const target = pile.current;
    const art = target?.closest(".felt")?.querySelector(`[data-card="${id}"] .face-art`);
    setFlight(
      target && art && !quiet && !reduced
        ? { id, from: art.getBoundingClientRect(), to: target.getBoundingClientRect(), drop }
        : null,
    );
  }
  function chooseOpponent(target: string) {
    if (!asking || !aim || busy) return;
    animatePlay(aim.id);
    if (kind(aim.id) === 15 && game.copySource !== undefined)
      submit({ type: "copy", source: game.copySource, target, card: aim.id, turn: aim.turn });
    else submit({ type: aim.type, target, card: aim.id, turn: aim.turn });
    select(null);
  }
  function group(side: string, players: Player[]) {
    return (
      <div className={"rivalline " + side}>
        {players.map((player) => (
          <Seat
            key={player.id}
            player={player}
            blind={blinded.includes(player.id)}
            timer={player.id === game.current && turnTimer}
            count={game.counts[player.id]}
            choose={
              asking &&
              (aim.type !== "favor" ? game.counts[player.id] !== undefined : game.counts[player.id] > 0)
                ? () => chooseOpponent(player.id)
                : choosing && game.counts[player.id] > 0
                  ? () => submit({ type: "target", request: steal.request, player: player.id })
                  : undefined
            }
          />
        ))}
      </div>
    );
  }
  return (
    <div
      className={"game-board" + (quiet ? " quiet" : "")}
      role="main"
      aria-label="Bàn chơi"
      onKeyDown={(e) => {
        if (e.key === "Escape") select(null);
      }}
    >
      <div className="board-bar" inert={targeting}>
        <div className="wordmark">
          <Image src="/assets/logos/cat.svg" alt="" width={100} height={70} />
          MÈO LỔ
        </div>
        <button
          className="room-tag"
          aria-label={"Sao chép mã phòng " + room.code}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(room.code);
              setCopied(true);
            } catch {
              window.prompt("Mã phòng", room.code);
            }
          }}
        >
          {copied ? (
            <>
              <Copy />
              ĐÃ CHÉP
            </>
          ) : (
            "PHÒNG " + room.code
          )}
        </button>
        <div className="board-tools">
          <button aria-label="Cách chơi" onClick={() => setPanel("Cách chơi")}>
            <CircleHelp />
          </button>
          <button aria-label="Cài đặt" onClick={() => setPanel("Cài đặt")}>
            <Settings />
          </button>
          <button aria-label="Rời phòng" onClick={() => setPanel("Rời phòng")}>
            <LogOut />
          </button>
        </div>
      </div>
      <div
        ref={felt}
        className="felt"
        onClick={(e) => {
          if (e.target === e.currentTarget) select(null);
        }}
      >
        <ReverseEffect
          direction={game.direction}
          pending={skipCounter?.skip === "reverse"}
          quiet={quiet || !!reduced}
        />
        {targeting && (
          <div
            className="target-overlay"
            aria-hidden="true"
            onClick={asking ? () => select(null) : undefined}
          />
        )}
        {group("north", north)}
        {group("west", west)}
        {group("east", others.slice(split))}
        <div
          inert={targeting}
          className={"center-play" + (dragging !== null ? " dropping" : "")}
          onDragOver={(e) => {
            if (dragging !== null) e.preventDefault();
          }}
          onDrop={(e) => {
            e.preventDefault();
            if (dragging !== null) play(dragging, { clientX: e.clientX, clientY: e.clientY });
          }}
        >
          {game.winner || response || asking || steal || (mine && (copying || dragging !== null)) ? (
            <div
              className={"turn-banner" + (response || copying ? " favor-banner" : "")}
              aria-live="polite"
            >
              {response?.copied && <Copy aria-label="Sao chép" size="1em" />}
              {game.winner ? (
                room.players.find((p) => p.id === game.winner)?.name + " thắng!"
              ) : blindCounter ? (
                <>
                  <span>
                    {blindCounter.blocked
                      ? "Bịt mắt bị chặn"
                      : "Bịt mắt → " + room.players.find((p) => p.id === blindCounter.target)?.name}
                  </span>
                  <Clock
                    key={blindCounter.request}
                    until={blindCounter.deadline}
                    now={snapshot.serverTime}
                  />
                </>
              ) : response && (skipCounter || shuffleCounter) ? (
                <>
                  <span>
                    {skipCounter
                      ? {
                          one: "Bỏ lượt",
                          all: "Super Skip",
                          reverse: "Đảo chiều",
                          attack: "Tấn công",
                          drawBottom: "Rút từ đáy",
                          targetedAttack: "Tấn công → " + attacked?.name,
                        }[skipCounter.skip]
                      : "Xáo bài"}
                    {response.blocked && " bị chặn"}
                  </span>
                  <Clock key={response.request} until={response.deadline} now={snapshot.serverTime} />
                </>
              ) : futureCounter ? (
                <>
                  <span>
                    {futureCounter.blocked
                      ? "Đã bị chặn"
                      : (futureCounter.alter ? "Đổi thứ tự " : "Xem trước ") + futureCounter.size + "x"}
                  </span>
                  <Clock
                    key={futureCounter.request}
                    until={futureCounter.deadline}
                    now={snapshot.serverTime}
                  />
                </>
              ) : favor ? (
                <>
                  <span>
                    {favor.stage === "counter"
                      ? favor.blocked
                        ? "Xin bài bị chặn"
                        : "Xin bài → " + giver?.name
                      : "Chờ " + giver?.name + " đưa bài"}
                  </span>
                  <Clock key={favor.request} until={favor.deadline} now={snapshot.serverTime} />
                </>
              ) : asking || choosing ? (
                "CHỌN ĐỐI THỦ"
              ) : steal ? (
                "ĐANG LẤY BÀI"
              ) : copying ? (
                <span>
                  {game.copySource === undefined
                    ? "Không thể sao chép"
                    : "Sao chép · " + face(game.copySource)[1]}
                </span>
              ) : (
                "THẢ BÀI VÀO ĐÂY"
              )}
            </div>
          ) : (
            <div className="turn-space" aria-hidden="true" />
          )}
          <div className="piles">
            <button
              className="pile"
              disabled={!remaining || !canAct}
              aria-label={"Bốc bài từ chồng rút, còn " + remaining + " lá"}
              onClick={draw}
            >
              <span ref={drawPile} className="stack">
                <Image unoptimized src={back} alt="" width={240} height={360} draggable={false} />
                {shuffleId && shuffleId !== initialShuffle && (
                  <ShuffleEffect key={shuffleId} quiet={quiet || !!reduced} />
                )}
              </span>
              <span className="pile-tag">
                CHỒNG BÀI <b>{remaining}</b>
              </span>
            </button>
            <button className="pile" onClick={() => setPanel("Bài đã đánh")} aria-label="Bài đã đánh">
              <span ref={pile} className="stack played">
                {topCard !== undefined && (
                  <Image
                    unoptimized
                    key={topCard}
                    src={src(topCard)}
                    width={240}
                    height={330}
                    alt={face(topCard)[1]}
                    draggable={false}
                  />
                )}
              </span>
              <span className="pile-tag">BÀI ĐÃ ĐÁNH</span>
            </button>
          </div>
        </div>
        <Seat
          player={me}
          blind={blinded.includes(selfId)}
          local
          count={game.counts[selfId]}
          timer={mine && turnTimer}
        />
        {flight && <PlayedCard key={flight.id} flight={flight} land={() => setFlight(null)} />}
        {blind ? (
          <BlindHand count={game.counts[selfId]} />
        ) : (
          <PlayerHand
            inert={targeting}
            gift={gift}
            drawPile={drawPile}
            drawn={drawn}
            bottomPending={bottomActor === selfId}
            played={discard[discard.length - 1]}
            hand={hand}
            selection={selection}
            select={select}
            play={play}
            setDragging={setDragging}
            quiet={quiet}
          />
        )}
        <div className="board-actions" inert={targeting}>
          {selected !== null && !steal && !response && (
            <button className="cancel-card" aria-label="Bỏ chọn" onClick={() => select(null)}>
              <X />
              <span>Bỏ chọn</span>
            </button>
          )}
          {response?.stage === "counter" && nope !== undefined ? (
            <button
              className="draw nope-action"
              aria-label="Vô hiệu hóa"
              disabled={busy}
              onClick={() => {
                animatePlay(nope);
                submit({ type: "nope", card: nope, request: response.request });
                select(null);
              }}
            >
              NOPE!
            </button>
          ) : (
            <button
              className="draw"
              disabled={
                !canAct ||
                (selected === null
                  ? !remaining
                  : buildingFive
                    ? !fiveReady
                    : second !== undefined || normalCat(selected) || feralCat(selected)
                      ? !matching || !canPair
                      : !canPlaySingle(selected))
              }
              onClick={() => (selected === null ? draw() : play(selected))}
            >
              <Layers fill="white" />
              {selected === null
                ? "BỐC BÀI"
                : second !== undefined
                  ? buildingFive && selection.length < 5
                    ? selection.length + "/5 LÁ"
                    : "COMBO " + selection.length
                  : asking
                    ? "CHỌN MÈO"
                    : "ĐÁNH BÀI"}
            </button>
          )}
        </div>
        <button
          className="talk"
          inert={targeting}
          aria-label="Trò chuyện"
          onClick={() => setPanel("Trò chuyện")}
        >
          <MessageSquareMore />
          {messages.length > read && <b>{messages.length - read}</b>}
        </button>
        <small className="board-note" role="status">
          {error ||
            (needsCat
              ? "Cần Mèo Thường"
              : buildingFive && !canRecover
                ? "Chưa có lá để lấy"
                : preview
                  ? "Xem thử"
                  : "Combo 2/3/5")}
        </small>
      </div>
      {future && (
        <FutureModal
          key={future.request}
          future={future}
          quiet={quiet || !!reduced}
          now={snapshot.serverTime}
          deadline={game.deadline}
          busy={busy}
          close={(order) => submit({ type: "closeFuture", request: future.request, order })}
          error={error}
        />
      )}
      {favor?.stage === "give" && favor.target === selfId && requester && (
        <FavorModal
          key={favor.request}
          requester={requester}
          giver={me}
          hand={hand}
          busy={busy}
          preview={preview}
          deadline={favor.deadline}
          now={snapshot.serverTime}
          give={(card) => {
            submit({ type: "give", request: favor.request, card });
            select(null);
          }}
        />
      )}
      {transfer?.favor && transfer.card !== undefined && (
        <FavorReceipt key={transfer.request} received={transfer.to === selfId} id={transfer.card} />
      )}
      {mine &&
        !transfer?.favor &&
        (steal?.discardChoices ||
          (transfer?.from === null && transfer.to === selfId) ||
          (victim && (steal?.options || steal?.types || miss || transfer?.to === selfId))) && (
          <CardStealModal
            key={steal?.request ?? miss?.request ?? transfer?.request}
            target={victim}
            game={game}
            serverTime={snapshot.serverTime}
            quiet={quiet || !!reduced}
            pick={(option, failed) => {
              if (steal)
                submit(
                  steal.discardChoices && typeof option === "number"
                    ? { type: "reclaim", request: steal.request, card: option }
                    : typeof option === "number"
                      ? { type: "nameCard", request: steal.request, kind: option }
                      : { type: "pick", request: steal.request, option },
                  failed,
                );
            }}
          />
        )}
      {game.placing && !game.winner && (
        <Modal label="Đặt lại Mèo nổ">
          <h2>
            Đặt lại Mèo nổ{" "}
            {game.deadline !== undefined && <Clock until={game.deadline} now={snapshot.serverTime} />}
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit({
                type: "place",
                turn: game.turn,
                position: Number(new FormData(e.currentTarget).get("position")) - 1,
              });
            }}
          >
            <label>
              Vị trí từ trên xuống{" "}
              <input
                name="position"
                required
                type="number"
                min={1}
                max={remaining + 1}
                defaultValue={1}
              />
            </label>
            <p>Hết giờ, máy chủ sẽ chọn vị trí ngẫu nhiên.</p>
            <button className="action yellow" disabled={busy}>
              Đặt lại
            </button>
          </form>
        </Modal>
      )}
      {panel && (
        <Modal label={panel} close={close}>
          <button className="round close" onClick={close} aria-label="Đóng">
            <X />
          </button>
          {panel !== "Trò chuyện" && <h2>{panel}</h2>}
          {panel === "Trò chuyện" && <Chat messages={messages} send={send} />}
          {panel === "Cách chơi" && (
            <>
              <p>
                Chọn 2 hoặc 3 lá cùng loại, bấm COMBO rồi chọn đối thủ. Bạn có 10 giây để chọn lá úp với
                bộ 2 hoặc gọi tên loại bài với bộ 3. Gọi sai hoặc hết giờ với bộ 3 thì mất 3 lá và không
                nhận bài. Các lá chức năng trong combo không kích hoạt hiệu ứng riêng. Biến thể 3x và 5x
                là hai loại khác nhau. Mỗi Mèo hoang chỉ thay được một Mèo Thường, miễn là bộ có ít nhất
                một Mèo Thường thật. Không thể đánh lẻ Mèo hoang.
              </p>
              <p>
                Chọn 5 lá khác loại rồi bấm COMBO 5 để lấy một lá đã có trong chồng bỏ. Không thể lấy Mèo
                nổ hoặc 5 lá vừa dùng. Sau 10 giây, server tự chọn ngẫu nhiên một lá hợp lệ.
              </p>
              <p>
                Sao chép dùng hiệu ứng của lá trên cùng chồng bỏ. Bạn chọn lại mục tiêu nếu cần. Không
                sao chép Mèo nổ, Gỡ bom, Nope, lá ghép combo hoặc một lá Sao chép khác.
              </p>
              <p>
                Bịt mắt úp bài của một đối thủ trong lượt kế tiếp của họ. Họ chỉ được bốc bài, vẫn có thể
                gỡ bom. Bịt mắt không kéo dài sang lượt thứ hai của Tấn công.
              </p>
              <p>
                Đánh Xin bài rồi chọn một đối thủ còn bài. Sau thời gian phản đòn, người đó có 15 giây để
                đưa bạn một lá. Nếu hết giờ, máy chủ chọn ngẫu nhiên.
              </p>
              <p>
                Xem trước và Đổi thứ tự cho bạn xem riêng tối đa 3 hoặc 5 lá trên cùng. Với Đổi thứ tự,
                chạm hai lá để đổi chỗ rồi xác nhận. Lá số 1 sẽ được rút trước.
              </p>
              <p>
                Rút từ đáy thay lần bốc bài cuối lượt bằng lá dưới cùng. Nếu bị Nope chặn, bạn chưa bốc
                bài và vẫn tiếp tục lượt. Nếu rút trúng Mèo nổ, bạn xử lý như bình thường.
              </p>
              <p>
                Xáo bài trộn ngẫu nhiên toàn bộ chồng rút sau khi hết thời gian phản đòn. Bạn vẫn tiếp
                tục lượt.
              </p>
              <p>
                Tấn công kết thúc lượt mà không bốc bài. Người kế tiếp chơi 2 lượt, mỗi lượt 30 giây.
                Đánh Tấn công đáp lại sẽ chuyển đúng 2 lượt cho người kế tiếp.
              </p>
              <p>
                Tấn công chỉ định cho bạn chọn bất kỳ đối thủ còn sống nào, kể cả người hết bài. Bạn
                không cần bốc bài. Người được chọn chơi đúng 2 lượt, sau đó lượt đi tiếp từ vị trí của họ
                theo chiều hiện tại.
              </p>
              <p>
                Bỏ lượt kết thúc một lượt mà không bốc bài. Nếu phải chơi hai lượt, bạn vẫn còn một lượt.
                Super Skip kết thúc tất cả lượt còn lại mà không bốc bài.
              </p>
              <p>
                Đảo chiều đổi hướng theo mũi tên và kết thúc một lượt mà không bốc bài. Nếu còn một lượt,
                bạn chơi tiếp trước khi chuyển người theo chiều mới.
              </p>
              <Rules />
            </>
          )}
          {panel === "Cài đặt" && (
            <>
              <label className="toggle">
                Giảm chuyển động
                <input
                  type="checkbox"
                  checked={quiet}
                  onChange={(e) => {
                    setQuiet(e.target.checked);
                    try {
                      localStorage.setItem("meo-reduce", String(e.target.checked));
                    } catch {}
                  }}
                />
              </label>
              {preview && (
                <button
                  className="action yellow"
                  onClick={() => {
                    previewMove({ type: "reset" });
                    setFlight(null);
                    select(null);
                    close();
                  }}
                >
                  <RotateCcw />
                  Đặt lại bàn mẫu
                </button>
              )}
            </>
          )}
          {panel === "Rời phòng" && (
            <button className="action yellow" onClick={leave}>
              Rời phòng và về sảnh
            </button>
          )}
          {panel === "Bài đã đánh" && (
            <div className="discard-cards">
              {discard
                .slice()
                .reverse()
                .map((id) => (
                  <Image key={id} src={src(id)} alt={face(id)[1]} width={176} height={248} />
                ))}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
