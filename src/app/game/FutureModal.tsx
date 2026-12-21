import { useState, useRef } from "react";
import { motion } from "motion/react";
import type { Future } from "../../match";
import { Card, Clock, Modal } from "./BoardParts";
import { face } from "./sampleCards";

type Props = {
  future: Future;
  now: number;
  deadline?: number;
  busy: boolean;
  quiet: boolean;
  close: (order?: number[]) => void;
  error: string;
};

export function FutureModal({ future, now, deadline, busy, quiet, close, error }: Props) {
  const { alter, types } = future;
  const title = (alter ? "Đổi thứ tự " : "Xem tương lai ") + future.size + "x";
  const editable = alter && types.length > 1;
  const [order, setOrder] = useState(() => types.map((_, i) => i));
  const [selected, select] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const dragged = useRef(false);
  const changed = order.some((original, i) => original !== i);
  const finish = () => close(alter ? order : undefined);
  function swap(a: number, b: number) {
    const next = [...order];
    [next[a], next[b]] = [next[b], next[a]];
    setOrder(next);
    select(null);
  }
  function position(x: number, y: number) {
    const target = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-future-position]");
    return target ? Number(target.dataset.futurePosition) : null;
  }
  return (
    <Modal label={title} className="steal future" close={editable ? undefined : finish}>
      <header>
        <h2>{title}</h2>
        {deadline !== undefined && <Clock now={now} until={deadline} />}
      </header>
      <p className="call-hint">
        {editable ? "Chạm hai lá hoặc kéo lá này lên lá khác để đổi chỗ." : "Chỉ bạn thấy các lá này."}{" "}
        Lá số 1 sẽ được rút trước.
      </p>
      <ol className="future-cards" aria-live="polite">
        {order.map((original, index) => {
          const type = types[original];
          const content = (
            <>
              <b>{index + 1}</b>
              <Card id={type} eager />
              <span>{face(type)[1]}</span>
            </>
          );
          return (
            <motion.li
              key={original}
              layout={editable && !quiet ? "position" : false}
              transition={{ duration: 0.2 }}
              style={{ animationDelay: index * 65 + "ms" }}
            >
              {editable ? (
                <button
                  className="future-swap"
                  data-future-position={index}
                  aria-pressed={selected === index}
                  data-over={over === index || undefined}
                  disabled={busy}
                  onPointerDown={(e) => {
                    if (!e.isPrimary || e.button !== 0) return;
                    dragged.current = false;
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                    const dest = position(e.clientX, e.clientY);
                    if (dest !== index) dragged.current = true;
                    setOver(dest === index ? null : dest);
                  }}
                  onPointerCancel={() => setOver(null)}
                  onPointerUp={(e) => {
                    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                    setOver(null);
                    const dest = position(e.clientX, e.clientY);
                    if (dest !== null && dest !== index) {
                      dragged.current = true;
                      swap(index, dest);
                    }
                  }}
                  onClick={(e) => {
                    if (e.detail && dragged.current) return;
                    if (selected === null) select(index);
                    else swap(selected, index);
                  }}
                >
                  {content}
                </button>
              ) : (
                content
              )}
            </motion.li>
          );
        })}
      </ol>
      {error && <p role="alert">{error}</p>}
      <div className="future-actions">
        {editable && (
          <button
            className="action"
            disabled={!changed || busy}
            onClick={() => {
              setOrder(types.map((_, i) => i));
              select(null);
            }}
          >
            Đặt lại
          </button>
        )}
        <button className="action yellow" disabled={busy} onClick={finish}>
          {editable ? "Xác nhận" : "Tiếp tục"}
        </button>
      </div>
    </Modal>
  );
}
