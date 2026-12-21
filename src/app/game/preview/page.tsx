"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { GameBoard } from "../GameBoard";
import type { Snapshot } from "../../../rooms";
import { socket, previewMove } from "../../online";

export default function Preview() {
  const router = useRouter();
  const [messages, setMessages] = useState<string[]>([]);
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [error, setError] = useState("");
  useEffect(() => {
    const client = socket();
    const reset = () => previewMove({ type: "reset" }, (result) => setError(result.error ?? ""));
    const offline = () => setError("Đang kết nối lại…");
    client.on("previewState", setSnapshot).on("connect", reset).on("connect_error", offline);
    if (client.connected) reset();
    return () => {
      client.off("previewState", setSnapshot).off("connect", reset).off("connect_error", offline);
    };
  }, []);
  return (
    <div className="home room">
      {snapshot ? (
        <GameBoard
          preview
          snapshot={snapshot}
          messages={messages}
          send={(text) => {
            if (text.trim()) setMessages((old) => [...old, "Bảo Anh · " + text.trim()]);
          }}
          leave={() => router.replace("/lobby")}
        />
      ) : (
        <p role="status">{error || "Đang mở bàn mẫu…"}</p>
      )}
    </div>
  );
}
