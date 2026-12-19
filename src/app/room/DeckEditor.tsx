import { useRef } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { availableCard, maxDeckSize, cards, decks, deckInfo, preset, type Room } from "../../rooms";

export function DeckEditor({
  room,
  update,
  host,
}: {
  room: Room;
  update: (next: Room) => void;
  host: boolean;
}) {
  const modal = useRef<HTMLDialogElement>(null);
  const { values, n, total, error } = deckInfo(room);
  return (
    <div className="pack">
      <label>
        Bộ bài
        <select
          disabled={!host}
          value={room.deck}
          onChange={(e) => {
            const deck = e.target.value as Room["deck"];
            update({ ...room, deck, custom: deck === "Custom" ? values : room.custom });
          }}
        >
          {decks.map((deck) => (
            <option key={deck}>{deck}</option>
          ))}
        </select>
      </label>
      {room.deck === "Custom" && host && (
        <button className="tool" onClick={() => modal.current?.showModal()}>
          <SlidersHorizontal />
          Chỉnh bài
        </button>
      )}
      <strong>{total} lá</strong>
      {error && <p role="alert">{error}</p>}
      <dialog ref={modal} aria-label="Chỉnh bộ bài">
        <section>
          <button className="close round" aria-label="Đóng" onClick={() => modal.current?.close()}>
            <X />
          </button>
          <h2>Bộ bài Custom</h2>
          <p>
            {n} người ·{" "}
            <b>
              {total}/{maxDeckSize} lá
            </b>
          </p>
          <div className="presets">
            {["Classic", "Extended"].map((key) => (
              <button key={key} onClick={() => update({ ...room, custom: preset(key, n) })}>
                Dùng {key}
              </button>
            ))}
          </div>
          {n < 6 && <p>Thẻ 5x chỉ dùng khi có từ 6 người.</p>}
          <div className="card-values">
            {cards.map((card, i) => (
              <label key={card}>
                {card}
                <input
                  type="number"
                  disabled={i === 0 || !availableCard(i, n)}
                  min={i === 1 ? n : 0}
                  max={i === 1 ? maxDeckSize : 10}
                  value={values[i]}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    const custom = [...values];
                    custom[i] = Math.max(
                      0,
                      Math.min(i === 1 ? maxDeckSize : 10, Math.floor(Number(e.target.value))),
                    );
                    update({ ...room, custom });
                  }}
                />
              </label>
            ))}
          </div>
          {error && <p role="alert">{error}</p>}
          <button className="action yellow" onClick={() => modal.current?.close()}>
            Xong
          </button>
        </section>
      </dialog>
    </div>
  );
}
