import { Card } from "./BoardParts";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLayoutEffect, useMemo, useRef, type CSSProperties, type RefObject } from "react";
import { back, face } from "./sampleCards";

type Props = {
  inert: boolean;
  drawPile: RefObject<HTMLSpanElement | null>;
  drawn: number | null;
  bottomPending: boolean;
  played?: number;
  gift?: { request: string; from: string; card: number };
  selection: number[];
  hand: number[];
  select: (id: number | null, browse?: boolean) => void;
  play: (id: number) => void;
  setDragging: (id: number | null) => void;
  quiet: boolean;
};

// Preserve the order of first appearance and the identity of each physical card.
function groupCards(hand: number[]) {
  const groups = new Map<string, number[]>();
  for (const id of hand) {
    const type = face(id)[0];
    const group = groups.get(type);
    if (group) group.push(id);
    else groups.set(type, [id]);
  }
  return Array.from(groups.values()).flat();
}

const slideMs = 340;

// Keep the back below the real stack until it clears the left edge.
export function slideBottomCard(pile: HTMLElement, destination?: DOMRect) {
  const from = pile.getBoundingClientRect();
  const dx = -Math.min(from.width * 1.08, from.left - 6);
  const dy = from.height * 0.12;
  const sleeve = document.createElement("span");
  sleeve.className = "bottom-card-back";
  sleeve.setAttribute("aria-hidden", "true");
  sleeve.style.backgroundImage = `url("${back}")`;
  pile.before(sleeve);
  const origin = sleeve.getBoundingClientRect();
  const start = from.left - origin.left;
  const top = from.top - origin.top;
  const exit = `translate(${start + dx}px,${top + dy}px) rotate(-8deg)`;
  const frames: Keyframe[] = [
    { transform: `translate(${start}px,${top}px) scale(.88)`, opacity: 0 },
    { transform: `translate(${start}px,${top + dy}px) scale(.94)`, opacity: 1, offset: 0.18 },
    { transform: exit, opacity: 1 },
  ];
  Object.assign(sleeve.style, { width: from.width + "px", height: from.height + "px" });
  pile.animate([{ translate: "0 0" }, { translate: "3% -9%", offset: 0.32 }, { translate: "0 0" }], {
    duration: slideMs + 80,
    easing: "ease-in-out",
  });
  const slide = sleeve.animate(frames, { duration: slideMs, easing: "ease-in-out", fill: "forwards" });
  slide.oncancel = () => sleeve.remove();
  slide.onfinish = () => {
    if (!destination) return sleeve.remove();
    const x = destination.left - origin.left + (destination.width - from.width) / 2;
    const y = destination.top - origin.top + (destination.height - from.height) / 2;
    const flight = sleeve.animate(
      [
        { transform: exit },
        { transform: `translate(${x}px,${y}px) rotate(8deg) scale(.38)`, opacity: 0 },
      ],
      { duration: 460, easing: "ease-in-out" },
    );
    flight.onfinish = flight.oncancel = () => sleeve.remove();
  };
  return new DOMRect(from.left + dx, from.top + dy, from.width, from.height);
}

// Animate inside the slot so the destination follows regrouping and resizing.
function flyIntoHand(pile: HTMLElement, card: HTMLButtonElement, bottom = false) {
  const art = card.querySelector<HTMLElement>(".draw-art");
  if (!art) return;
  const from = bottom ? slideBottomCard(pile) : pile.getBoundingClientRect();
  const to = card.getBoundingClientRect();
  const x = from.left - to.left + (from.width - to.width) / 2;
  const y = from.top - to.top + (from.height - to.height) / 2;
  card.inert = true;
  card.dataset.drawing = bottom ? "bottom" : "";
  art.style.setProperty("--back", `url("${back}")`);
  const animation = art.animate(
    [
      {
        transform: `translate(${x}px,${y}px) rotate(${bottom ? -8 : -4}deg) rotateY(180deg) scale(${from.width / to.width},${from.height / to.height})`,
        easing: "ease-out",
      },
      {
        offset: 0.34,
        transform: `translate(${x * 0.64}px,${y * 0.78}px) rotate(6deg) rotateY(115deg) scale(1.15)`,
        easing: "ease-in-out",
      },
      {
        offset: 0.72,
        transform: `translate(${x * 0.12}px,${y * 0.25}px) rotate(-3deg) rotateY(0deg) scale(1.1)`,
        easing: "ease-out",
      },
      { transform: "none" },
    ],
    { duration: 540, delay: bottom ? slideMs : 0 },
  );
  if (bottom) art.animate([{ opacity: 0 }, { opacity: 0 }], { duration: slideMs });
  animation.onfinish = animation.oncancel = () => {
    card.inert = false;
    delete card.dataset.drawing;
    art.style.removeProperty("--back");
  };
}

export function BlindHand({ count }: { count: number }) {
  const span = count - 1;
  return (
    <div className="my-hand blind-hand" role="group" aria-label={count + " lá úp"}>
      <span role="status">Bị bịt mắt · Chỉ được bốc bài</span>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="face"
          aria-hidden="true"
          style={{ "--hand-span": Math.max(1, span), "--hand-slot": i - span / 2 } as CSSProperties}
        >
          <span className="face-art" style={{ backgroundImage: `url("${back}")` }} />
        </span>
      ))}
    </div>
  );
}

export function PlayerHand({
  inert,
  hand,
  played,
  gift,
  selection,
  drawn,
  bottomPending,
  drawPile,
  select,
  play,
  setDragging,
  quiet,
}: Props) {
  const ordered = useMemo(() => groupCards(hand), [hand]);
  const reduced = useReducedMotion();
  const instant = quiet || reduced;
  const swiping = useRef(false);
  const startX = useRef(0);
  const span = ordered.length - 1;
  const tray = useRef<HTMLDivElement>(null);
  const previousGift = useRef(gift?.request);
  useLayoutEffect(() => {
    if (!gift || gift.request === previousGift.current) return;
    previousGift.current = gift.request;
    if (instant) return;
    const card = tray.current?.querySelector<HTMLButtonElement>(`[data-card="${gift.card}"]`);
    const source = tray.current
      ?.closest(".felt")
      ?.querySelector<HTMLElement>(`[data-seat="${gift.from}"] .headshot`);
    if (card && source) flyIntoHand(source, card);
  }, [gift, instant]);
  const previousDraw = useRef(drawn);
  const wasBottomPending = useRef(bottomPending);
  useLayoutEffect(() => {
    const bottom = wasBottomPending.current;
    wasBottomPending.current = bottomPending;
    if (previousDraw.current === drawn) return;
    previousDraw.current = drawn;
    if (instant || drawn === null || !drawPile.current) return;
    const card = tray.current?.querySelector<HTMLButtonElement>(`[data-card="${drawn}"]`);
    if (card) flyIntoHand(drawPile.current, card, bottom);
  }, [drawn, drawPile, instant, bottomPending]);
  return (
    <div
      ref={tray}
      className="my-hand"
      inert={inert}
      role="group"
      aria-label={"Bài trên tay, " + hand.length + " lá"}
      onPointerDown={(e) => {
        swiping.current = false;
        startX.current = e.clientX;
      }}
      onPointerMove={(e) => {
        if (
          e.pointerType !== "touch" ||
          !e.buttons ||
          (!swiping.current && Math.abs(e.clientX - startX.current) < 5)
        )
          return;
        const hit = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLButtonElement>(".face");
        if (hit && e.currentTarget.contains(hit)) {
          swiping.current = true;
          select(Number(hit.dataset.card), true);
        }
      }}
      onClickCapture={(e) => {
        if (swiping.current && e.detail) {
          e.stopPropagation();
          swiping.current = false;
        }
      }}
    >
      <AnimatePresence initial={false} custom={played}>
        {ordered.map((id, index) => {
          const [type, name, description] = face(id);
          return (
            <motion.button
              key={id}
              className="face"
              data-card={id}
              data-type={type}
              style={
                {
                  "--hand-span": Math.max(1, span),
                  "--hand-slot": index - span / 2,
                  "--anchor": (span ? (100 * index) / span : 50) + "%",
                  "--hit": index === span ? "100%" : "min(100%, var(--step))",
                } as CSSProperties
              }
              initial={
                instant || drawn === id || gift?.card === id
                  ? false
                  : { opacity: 0, y: "-12%", scale: 0.88 }
              }
              animate={{ opacity: 1, y: "0%", scale: 1 }}
              variants={{
                leave: (lastPlayed: number) =>
                  lastPlayed === id
                    ? { opacity: 0, "--hit-events": "none", transition: { duration: 0 } }
                    : { opacity: 0, y: "-35%", scale: 0.86, "--hit-events": "none" },
              }}
              exit="leave"
              transition={{ duration: instant ? 0 : 0.2, ease: "easeOut" }}
              aria-label={name}
              aria-pressed={selection.includes(id)}
              onClick={() => (selection[0] === id && selection.length === 1 ? play(id) : select(id))}
              onKeyDown={(e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                e.preventDefault();
                const next =
                  e.key === "ArrowRight"
                    ? e.currentTarget.nextElementSibling
                    : e.currentTarget.previousElementSibling;
                if (next instanceof HTMLButtonElement) next.focus();
              }}
            >
              <span className="draw-art">
                <span className="face-art">
                  <Card id={id} />
                </span>
              </span>
              <span className="skill">
                <b>{name}</b>
                {description}
              </span>
              <span
                className="card-hit"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData("text/plain", String(id));
                  setDragging(id);
                }}
                onDragEnd={() => setDragging(null)}
                aria-hidden="true"
              />
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
