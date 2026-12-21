import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Layers } from "lucide-react";
import { motion } from "motion/react";
import type { Player } from "../../rooms";
import type { MatchView } from "../../match";
import { Card, Modal, PlayerAvatar, Clock } from "./BoardParts";
import { face } from "./sampleCards";
import "./steal.css";

type Props = {
  target?: Player;
  game: MatchView;
  serverTime: number;
  quiet: boolean;
  pick: (option: string | number, failed: () => void) => void;
};

// Keyed by the server request. Retain only the opaque choices during the reveal.
export function CardStealModal({ target, game, serverTime, quiet, pick }: Props) {
  const [options] = useState(game.steal?.options);
  const [fromDiscard] = useState(!!game.steal?.discardChoices);
  const [types] = useState(game.steal?.discardChoices ?? game.steal?.types);
  const [pending, setPending] = useState(false);
  const [done, finish] = useState(false);
  const lock = useRef(false);
  const chosen = useRef<HTMLButtonElement>(null);
  const result = game.transfer;
  const winner = result?.option;
  const card = result?.card;
  const title = fromDiscard
    ? "Lấy 1 lá từ chồng bỏ"
    : (types ? "Gọi tên bài của " : "Chọn 1 lá bài của ") + target?.name;
  const miss = game.miss;
  function choose(option: string | number) {
    if (lock.current || result || miss) return;
    lock.current = true;
    setPending(true);
    pick(option, () => {
      lock.current = false;
      setPending(false);
    });
  }
  useEffect(() => {
    if (!types || !miss) return;
    const timer = setTimeout(() => finish(true), 1800);
    return () => clearTimeout(timer);
  }, [types, miss]);
  useLayoutEffect(() => {
    if ((!types && !options) || done || card === undefined || !chosen.current) return;
    const slot = document.querySelector<HTMLElement>(`.my-hand [data-card="${card}"]`);
    if (slot) slot.style.visibility = "hidden";
    const timer = setTimeout(
      () => {
        const start = chosen.current?.getBoundingClientRect();
        finish(true);
        if (!slot || !start || quiet) return;
        const end = slot.getBoundingClientRect();
        const dx = start.left - end.left + (start.width - end.width) / 2;
        const dy = start.top - end.top + (start.height - end.height) / 2;
        const art = slot.querySelector<HTMLElement>(".draw-art")!;
        slot.dataset.drawing = "";
        slot.inert = true;
        const flight = art.animate(
          [
            { transform: `translate(${dx}px,${dy}px) scale(${start.width / end.width}) rotate(-4deg)` },
            { transform: "none" },
          ],
          { duration: 440, easing: "cubic-bezier(.22,.7,.2,1)" },
        );
        flight.onfinish = flight.oncancel = () => {
          slot.inert = false;
          delete slot.dataset.drawing;
        };
      },
      quiet ? 350 : 1080,
    );
    return () => {
      clearTimeout(timer);
      if (slot) slot.style.visibility = "";
    };
  }, [card, options, types, done, quiet]);
  if ((!options && !types) || done) return null;
  const span = (options?.length ?? 1) - 1;
  return (
    <Modal label={title} className={quiet ? "steal quiet-pick" : "steal"}>
      <header>
        {target ? <PlayerAvatar player={target} /> : <Layers className="discard-icon" aria-hidden />}
        <h2>{title}</h2>
        {game.steal ? (
          <Clock until={game.steal.deadline} now={serverTime} />
        ) : (
          <span className="pick-clock" aria-hidden="true">
            {miss ? "×" : "✓"}
          </span>
        )}
      </header>
      {types ? (
        card !== undefined || miss ? (
          <div className="named-result" role="status">
            {card !== undefined ? (
              <>
                <button disabled ref={chosen} className="named-card">
                  <Card id={card} />
                </button>
                <p>Đã lấy 1 lá {face(card)[1]}</p>
              </>
            ) : (
              <>
                <p>
                  {miss?.kind === undefined
                    ? "Hết giờ!"
                    : target?.name + " không có " + face(miss.kind)[1] + "."}
                </p>
                <span>Bạn đã dùng 3 lá và không nhận được bài.</span>
              </>
            )}
          </div>
        ) : (
          <>
            <p className="call-hint">
              {fromDiscard ? (
                "Chọn một lá có sẵn trước combo, trừ Mèo nổ."
              ) : (
                <>Chọn một loại bài. Nếu {target?.name} có, bạn nhận 1 lá.</>
              )}
            </p>
            <div className={fromDiscard ? "call-grid discard-grid" : "call-grid"}>
              {types.map((type) => (
                <button key={type} disabled={pending} onClick={() => choose(type)}>
                  <Card id={type} eager />
                  <span>{face(type)[1]}</span>
                </button>
              ))}
            </div>
          </>
        )
      ) : (
        <>
          <div className="pick-row" style={{ "--gaps": Math.max(1, span) } as CSSProperties}>
            {options!.map((id, index) => {
              const selected = id === winner;
              return (
                <button
                  key={id}
                  ref={selected ? chosen : undefined}
                  className={"pick-card" + (selected ? " revealed" : "")}
                  aria-label={"Lá bài " + (index + 1)}
                  disabled={!!pending || !!result}
                  style={
                    {
                      "--index": index - span / 2,
                      "--hit": index === span ? "100%" : "min(100%,var(--step))",
                    } as CSSProperties
                  }
                  onClick={() => choose(id)}
                >
                  <motion.span
                    className="pick-enter"
                    initial={quiet ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: result && !selected ? 0 : 1, y: 0 }}
                    transition={{
                      duration: quiet ? 0 : 0.18,
                      delay: quiet || result ? 0 : Math.min(index * 0.045, 0.35),
                    }}
                  >
                    <span className="pick-flip">
                      <span className="pick-back">
                        <Card />
                      </span>
                      {selected && card !== undefined && (
                        <span className="pick-front">
                          <Card id={card} alt={face(card)[1]} />
                        </span>
                      )}
                    </span>
                  </motion.span>
                  <span className="card-hit" />
                </button>
              );
            })}
          </div>
          <p role="status" className={result ? "pick-result" : undefined}>
            {card !== undefined
              ? face(card)[1]
              : pending
                ? "Đang lấy bài…"
                : options!.length + " lá bài"}
          </p>
        </>
      )}
    </Modal>
  );
}
