"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BookOpen, LogIn, Play, Plus, Settings, X, Pencil } from "lucide-react";
import { CreateRoom, JoinRoom, Rules } from "./rooms";

import Link from "next/link";
import { cats, type Profile, type Cat } from "../rooms";
import { command, socket } from "./online";
import { Lobby } from "./lobby/Lobby";
import { WaitingRoom } from "./room/WaitingRoom";

const initial: Profile = { name: "Mèo Cam", cat: "cam" };

const titles = {
  create: "Tạo phòng",
  join: "Vào phòng",
  rules: "Cách chơi",
  settings: "Cài đặt",
  profile: "Hồ sơ của bạn",
};
type Panel = keyof typeof titles;

function Avatar({ cat }: { cat: Cat }) {
  return <Image src={`/assets/avatars/meo-${cat}.webp`} alt={cats[cat]} width={80} height={80} />;
}

function ProfileForm({ profile, save }: { profile: Profile; save: (value: Profile) => void }) {
  const [name, setName] = useState(profile.name);
  const [cat, setCat] = useState(profile.cat);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim()) save({ name: name.trim(), cat });
      }}
    >
      <label>
        Biệt danh
        <input value={name} maxLength={20} onChange={(e) => setName(e.target.value)} required />
      </label>
      <fieldset>
        <legend>Chọn mèo của bạn</legend>
        <div className="cats">
          {(Object.keys(cats) as Cat[]).map((key) => (
            <button type="button" key={key} aria-pressed={key === cat} onClick={() => setCat(key)}>
              <Avatar cat={key} />
            </button>
          ))}
        </div>
      </fieldset>
      <button className="action yellow" disabled={!name.trim()}>
        Lưu hồ sơ
      </button>
    </form>
  );
}

export function GameShell({ screen }: { screen: "home" | "lobby" | "room" }) {
  const [ready, setReady] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [profile, setProfile] = useState(initial);
  const [quiet, setQuiet] = useState(false);
  const [invite, setInvite] = useState("");
  const [temporary, setTemporary] = useState(false);

  useEffect(() => {
    if (screen !== "room" && socket().connected) command({ type: "leave" });
    const frame = requestAnimationFrame(() => {
      try {
        const saved = JSON.parse(localStorage.getItem("meo-profile") || "null");
        if (typeof saved?.name === "string" && saved.name.trim() && Object.hasOwn(cats, saved.cat)) {
          setProfile(saved);
        }
        setQuiet(localStorage.getItem("meo-reduce") === "true");
      } catch {
        setTemporary(true);
      }
      setReady(true);
      if (screen !== "room" && new URLSearchParams(location.search).has("room")) {
        setInvite(location.href);
        setPanel("join");
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [screen]);

  useEffect(() => {
    const dialog = modal.current;
    if (!dialog) return;
    if (panel) {
      dialog.showModal();
      dialog.scrollTop = 0;
      dialog.querySelector<HTMLElement>("input, .action, summary")?.focus();
    } else dialog.close();
  }, [panel]);

  function remember(key: string, value: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      setTemporary(true);
    }
  }

  function close() {
    setPanel(null);
    if (screen !== "room" && new URLSearchParams(location.search).has("room")) {
      window.history.replaceState(null, "", location.pathname);
      setInvite("");
    }
  }

  const choices = (
    <div className="choices">
      <button className="action blue" onClick={() => setPanel("create")}>
        <Plus />
        Tạo phòng
      </button>
      <button className="action green" onClick={() => setPanel("join")}>
        <LogIn />
        Vào phòng
      </button>
    </div>
  );

  return (
    <div className={["home", screen === "home" ? "" : screen, quiet ? "quiet" : ""].join(" ")}>
      <header>
        <h1>
          <Image src="/assets/logos/cat.svg" alt="" width={100} height={70} />
          Mèo Lổ
        </h1>
        <button
          className="profile"
          aria-label={`Sửa hồ sơ của ${profile.name}`}
          onClick={() => setPanel("profile")}
        >
          <Avatar cat={profile.cat} />
          <span>{profile.name}</span>
        </button>
        <button className="round" aria-label="Cài đặt" onClick={() => setPanel("settings")}>
          <Settings />
        </button>
      </header>
      {screen === "lobby" ? (
        <Lobby actions={choices} />
      ) : screen === "room" ? (
        ready && <WaitingRoom profile={profile} />
      ) : (
        <main>
          <Image
            className="hero"
            src="/assets/mascots/hero.webp"
            width={1254}
            height={1254}
            sizes="(max-width: 760px) 90vw, 56vw"
            preload
            alt="Mèo Lổ cầm bài nhảy khỏi tia nổ"
          />
          <div className="menu">
            <Image
              className="logo"
              src="/assets/logos/meo-lo.webp"
              width={1536}
              height={1024}
              sizes="(max-width: 760px) 80vw, 44vw"
              preload
              alt="Mèo Lổ"
            />
            <Link className="action yellow start" href="/lobby">
              <Play fill="currentColor" />
              CHƠI NGAY
            </Link>
            {choices}
            <button className="guide" onClick={() => setPanel("rules")}>
              <BookOpen />
              Cách chơi
            </button>
          </div>
        </main>
      )}
      <dialog
        ref={modal}
        aria-labelledby="panel-title"
        onCancel={close}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        {panel && (
          <section key={panel}>
            <button className="round close" aria-label="Đóng" onClick={close}>
              <X />
            </button>
            <h2 id="panel-title">{titles[panel]}</h2>
            {panel === "profile" && (
              <ProfileForm
                profile={profile}
                save={(next) => {
                  setProfile(next);
                  remember("meo-profile", next);
                  if (screen === "room") command({ type: "profile", profile: next });
                  close();
                }}
              />
            )}
            {panel === "settings" && (
              <>
                <label className="toggle">
                  Giảm chuyển động
                  <input
                    type="checkbox"
                    checked={quiet}
                    onChange={(event) => {
                      setQuiet(event.target.checked);
                      remember("meo-reduce", event.target.checked);
                    }}
                  />
                </label>
                <button className="action blue" onClick={() => setPanel("profile")}>
                  <Pencil />
                  Sửa hồ sơ
                </button>
              </>
            )}
            {panel === "create" && <CreateRoom profile={profile} close={close} />}
            {panel === "join" && <JoinRoom invite={invite} />}
            {panel === "rules" && <Rules />}
            {temporary && <p role="status">Trình duyệt đang chặn lưu tùy chọn.</p>}
          </section>
        )}
      </dialog>
    </div>
  );
}
