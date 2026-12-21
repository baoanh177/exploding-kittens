import type { Player } from "../../rooms";
import { Card, Clock, Modal, PlayerAvatar } from "./BoardParts";
import { face } from "./sampleCards";

type Props = {
  requester: Player;
  giver: Player;
  hand: number[];
  deadline: number;
  now: number;
  busy: boolean;
  give: (card: number) => void;
  preview: boolean;
};

export function FavorModal({ requester, giver, hand, deadline, now, busy, give, preview }: Props) {
  const title = "Đưa 1 lá cho " + requester.name;
  return (
    <Modal label={title} className="steal">
      <header>
        <PlayerAvatar player={requester} />
        <h2>{title}</h2>
        <Clock until={deadline} now={now} />
      </header>
      <p className="call-hint">
        {preview && <>Bạn đang đóng vai {giver.name}. </>}Chọn một lá để đưa ngay. Hết giờ, máy chủ chọn
        ngẫu nhiên.
      </p>
      <div className="call-grid discard-grid">
        {hand.map((id) => (
          <button key={id} disabled={busy} onClick={() => give(id)}>
            <Card id={id} eager />
            <span>{face(id)[1]}</span>
          </button>
        ))}
      </div>
    </Modal>
  );
}
