import Image from "next/image";
import { useState, useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import type { Player } from "../../rooms";
import { back, src } from "./sampleCards";

export function Card({ id, alt = "", eager = false }: { id?: number; alt?: string; eager?: boolean }) {
  return (
    <Image
      unoptimized
      loading={eager ? "eager" : "lazy"}
      src={id === undefined ? back : src(id)}
      width={180}
      height={250}
      alt={alt}
      draggable={false}
    />
  );
}
export function PlayerAvatar({ player }: { player: Player }) {
  return (
    <div className="headshot">
      <Image src={`/assets/avatars/meo-${player.cat}.webp`} width={160} height={160} alt="" />
    </div>
  );
}

export function Modal({
  label,
  close,
  children,
  className = "",
}: {
  label: string;
  close?: () => void;
  children: ReactNode;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      className={"board-dialog " + className}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        close?.();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close?.();
      }}
    >
      <section>{children}</section>
    </dialog>
  );
}

export function Clock({ until, now }: { until: number; now: number }) {
  const [left, setLeft] = useState(Math.ceil((until - now) / 1000));
  useEffect(() => {
    const end = performance.now() + until - now;
    const update = () => setLeft(Math.max(0, Math.ceil((end - performance.now()) / 1000)));
    const timer = setInterval(update, 100);
    return () => clearInterval(timer);
  }, [until, now]);
  return <span className="pick-clock">{left}s</span>;
}
