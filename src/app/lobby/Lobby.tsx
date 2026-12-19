import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, RefreshCw, Search, SlidersHorizontal, Users, X } from "lucide-react";
import { capacities, decks, status, type Listing } from "../../rooms";
import { socket, roomPath, lost } from "../online";

const options = {
  "Bộ bài": decks,
  "Trạng thái": ["Còn chỗ", "Đã đầy", "Đang chơi"],
  "Số người tối đa": capacities.map(String),
};
type Filter = keyof typeof options;
const normalize = (value: string) =>
  value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("đ", "d");

export function Lobby({ actions }: { actions: ReactNode }) {
  const [rooms, setRooms] = useState<Listing[]>([]);
  const [message, setMessage] = useState("Đang tải danh sách phòng…");
  const [filters, setFilters] = useState<Partial<Record<Filter, string>>>({});
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [refreshes, setRefreshes] = useState(0);
  useEffect(() => {
    const client = socket();
    const watch = () => {
      client.emit("watch", true);
    };
    const receive = (items: Listing[]) => {
      setMessage("");
      setRooms(items);
    };
    const offline = () => {
      setRooms([]);
      setMessage(lost);
    };
    client
      .on("rooms", receive)
      .on("connect", watch)
      .on("disconnect", offline)
      .on("connect_error", offline);
    if (client.connected) watch();
    return () => {
      client
        .off("rooms", receive)
        .off("connect", watch)
        .off("disconnect", offline)
        .off("connect_error", offline);
      if (client.connected) client.emit("watch", false);
    };
  }, []);
  function reset() {
    setFilters({});
    setSearch("");
  }
  const list = rooms
    .filter((room) => {
      const fields: Record<Filter, string> = {
        "Bộ bài": room.deck,
        "Trạng thái": status(room),
        "Số người tối đa": String(room.capacity),
      };
      return (
        [room.name, room.owner.name].some((value) =>
          normalize(value).includes(normalize(search.trim())),
        ) &&
        (Object.keys(filters) as Filter[]).every((key) => !filters[key] || filters[key] === fields[key])
      );
    })
    .sort((a, b) => Number(status(b) === "Còn chỗ") - Number(status(a) === "Còn chỗ"));
  const active = Object.values(filters).filter(Boolean).length;
  return (
    <div role="main" className="arena">
      <div className="arena-top">
        <Link className="back" href="/">
          <ArrowLeft />
          Trang chủ
        </Link>
        <span className="demo">Trực tuyến</span>
      </div>
      <div className="headline">
        <Image width={128} height={128} alt="" src="/assets/mascots/room-flag.webp" />
        <h2>SẢNH CHƠI</h2>
        {actions}
      </div>
      <div className="paper finder">
        <div className="search-row">
          <label>
            <Search />
            <input
              type="search"
              placeholder="Tìm tên phòng hoặc chủ phòng"
              aria-label="Tìm phòng"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <button className="tool mobile-filter" aria-expanded={open} onClick={() => setOpen(!open)}>
            <SlidersHorizontal />
            Lọc{active ? " " + active : ""}
          </button>
          <button
            className="tool"
            aria-label="Làm mới"
            onClick={() => {
              if (socket().connected) socket().emit("watch", true);
              else socket().connect();
              setRefreshes((n) => n + 1);
            }}
          >
            <RefreshCw key={refreshes} className={refreshes ? "spin" : ""} />
            <span>Làm mới</span>
          </button>
        </div>
        <div className={"filters " + (open ? "expanded" : "")}>
          {(Object.keys(options) as Filter[]).map((key) => (
            <label key={key}>
              {key}
              <select
                value={filters[key] ?? ""}
                onChange={(e) => setFilters({ ...filters, [key]: e.target.value })}
              >
                <option value="">Tất cả</option>
                {options[key].map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
          ))}
          <button onClick={reset}>
            <X />
            Xóa bộ lọc
          </button>
        </div>
      </div>
      <div className="list-title">
        <h3>Danh sách phòng</h3>
        <span role="status">
          {list.length} phòng<span className="sr-only"> · Làm mới {refreshes} lần</span>
        </span>
      </div>
      <div className="room-list">
        {message ? (
          <div className="paper empty">{message}</div>
        ) : (
          !list.length && (
            <div className="paper empty">
              Không tìm thấy phòng phù hợp.<button onClick={reset}>Xóa bộ lọc</button>
            </div>
          )
        )}
        {list.map((room) => {
          const owner = room.owner,
            state = status(room);
          return (
            <article key={room.code} className="paper room-row">
              <div className="identity">
                <Image width={56} height={56} src={`/assets/avatars/meo-${owner.cat}.webp`} alt="" />
                <div>
                  <h4>{room.name}</h4>
                  <p>Chủ phòng · {owner.name}</p>
                </div>
              </div>
              <span className={"badge " + room.deck}>{room.deck}</span>
              <span className="seats">
                <Users size={20} />
                {room.count}/{room.capacity}
              </span>
              {state === "Còn chỗ" ? (
                <Link href={roomPath(room.code)} className="action green">
                  Tham gia <ArrowRight size={18} />
                </Link>
              ) : (
                <span className="closed">{state}</span>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
