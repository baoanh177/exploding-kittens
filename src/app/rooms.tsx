import Image from "next/image";
import { useState } from "react";
import { LogIn, Plus } from "lucide-react";
import { capacities, access, type Profile, type Room } from "../rooms";
import { command, parseInvite, roomPath } from "./online";
import { useRouter } from "next/navigation";

const roomNames = [
  "Mái nhà",
  "Sân thượng",
  "Chợ cá",
  "Gầm bàn",
  "Nhà kho",
  "Ban công",
  "Nhà hoang",
  "Chuồng gà",
  "Gầm giường",
];

export function CreateRoom({ profile, close }: { profile: Profile; close: () => void }) {
  const router = useRouter();
  const [defaultName] = useState(() => roomNames[Math.floor(Math.random() * roomNames.length)]);
  const [busy, setBusy] = useState(false);
  const [count, setCount] = useState(5);
  const [kind, setKind] = useState<Room["access"]>("Công khai");
  const [error, setError] = useState("");
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const name = String(data.get("roomName")).trim();
        const password = String(data.get("password") ?? "");
        if (!name || (kind === "Riêng tư" && !password.trim())) {
          setError("Tên phòng và mật khẩu không thể chỉ có khoảng trắng.");
          return;
        }
        setBusy(true);
        command(
          { type: "create", profile, name, password, access: kind, capacity: count },
          ({ code, error }) => {
            if (!code) {
              setError(error || "Không thể tạo phòng.");
              setBusy(false);
              return;
            }
            close();
            router.push(roomPath(code));
          },
        );
      }}
    >
      <Image className="flag" src="/assets/mascots/room-flag.webp" alt="" width={150} height={150} />
      <label>
        Tên phòng
        <input name="roomName" required maxLength={36} defaultValue={defaultName} />
      </label>
      <label>
        Loại phòng
        <select value={kind} onChange={(e) => setKind(e.target.value as Room["access"])}>
          {access.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      </label>
      {kind === "Riêng tư" && (
        <label>
          Mật khẩu phòng
          <small className="block font-medium">
            Phòng ẩn khỏi sảnh. Link mời hợp lệ cho phép bỏ qua mật khẩu.
          </small>
          <input
            name="password"
            type="password"
            required
            autoComplete="new-password"
            maxLength={128}
            placeholder="Đặt mật khẩu phòng"
          />
        </label>
      )}
      <fieldset>
        <legend>Số người tối đa</legend>
        <div className="counts">
          {capacities.map((n) => (
            <button type="button" key={n} aria-pressed={count === n} onClick={() => setCount(n)}>
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      <p>30 giây mỗi lượt</p>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy} className="action yellow">
        <Plus />
        Tạo phòng
      </button>
    </form>
  );
}

export function JoinRoom({ invite }: { invite: string }) {
  const [entry, setEntry] = useState(() => parseInvite(invite) ?? { code: "", ticket: "" });
  const [error, setError] = useState("");

  function change(raw: string) {
    setError("");
    if (/^[a-z0-9]{0,6}$/i.test(raw)) {
      setEntry({ code: raw.toUpperCase(), ticket: "" });
      return;
    }
    const parsed = parseInvite(raw);
    if (!parsed) setError("Kiểm tra lại mã hoặc liên kết mời nhé!");
    setEntry(parsed ?? { code: "", ticket: "" });
  }
  const { code, ticket } = entry;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (code.length !== 6) setError("Mã phòng cần đủ 6 chữ cái hoặc chữ số.");
        else location.assign(roomPath(code, ticket));
      }}
    >
      <label>
        Nhập mã phòng hoặc dán liên kết mời
        <span className="code">
          <input
            aria-invalid={!!error}
            value={code}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => change(e.target.value)}
            onPaste={(e) => {
              const raw = e.clipboardData.getData("text").trim();
              if (raw.length >= 6) {
                e.preventDefault();
                change(raw);
              }
            }}
          />
          {Array.from({ length: 6 }, (_, i) => (
            <span aria-hidden key={i} className={i === code.length ? "current" : ""}>
              {code[i]}
            </span>
          ))}
        </span>
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="action green">
        <LogIn />
        Tham gia
      </button>
    </form>
  );
}

const rules = [
  [
    "Bắt đầu ván",
    "Mỗi người nhận 4 lá ngẫu nhiên và 1 Gỡ bom. Số Mèo nổ ít hơn số người chơi 1 lá. Người đi đầu được chọn ngẫu nhiên.",
  ],
  [
    "Đến lượt bạn",
    "Bạn có 30 giây để đánh bài hoặc combo. Rút 1 lá để kết thúc lượt. Hết giờ, bạn tự động rút. Bỏ lượt giúp bạn tránh một lần rút. Tấn công chuyển đúng 2 lượt cho người kế tiếp, không cộng dồn.",
  ],
  [
    "Rút trúng Mèo nổ",
    "Nếu có Gỡ bom, bạn tự dùng 1 lá và có 15 giây để bí mật đặt lại bom. Hết giờ, bom được đặt ngẫu nhiên. Nếu không có Gỡ bom, bạn bị loại và có thể xem tiếp ván.",
  ],
  [
    "Phản đòn",
    "Dùng Vô hiệu hóa trong 5 giây để chặn một hành động hoặc một lá Vô hiệu hóa khác. Mỗi lần phản đòn mở lại 5 giây. Không thể chặn combo, Mèo nổ hoặc Gỡ bom.",
  ],
  [
    "Ghép combo",
    "2 lá cùng loại cho phép lấy ngẫu nhiên 1 lá của đối thủ. Với 3 lá cùng loại, gọi tên 1 lá để lấy nếu họ có. Với 5 lá khác loại, lấy 1 lá đã có trong chồng bỏ trước đó, trừ Mèo nổ.",
  ],
];

export function Rules() {
  return (
    <>
      <p>Chơi cùng 2–10 người. Mèo cuối cùng còn lại sẽ thắng!</p>
      {rules.map(([title, body], index) => (
        <details key={title} open={index === 0}>
          <summary>{title}</summary>
          <p>{body}</p>
        </details>
      ))}
    </>
  );
}
