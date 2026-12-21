import { useEffect, useRef } from "react";
import { Send } from "lucide-react";

const reactions = ["😻", "😹", "🙀", "😼", "❤️"];
export function Chat({ messages, send }: { messages: string[]; send: (text: string) => void }) {
  const chat = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (chat.current) chat.current.scrollTop = chat.current.scrollHeight;
  }, [messages]);
  return (
    <div className="paper chat">
      <h3>Trò chuyện</h3>
      <div className="messages" ref={chat} role="log">
        {!messages.length && <p>Gửi lời chào đến hội mèo!</p>}
        {messages.map((text, i) => (
          <p key={i}>{text}</p>
        ))}
      </div>
      <div className="reactions">
        {reactions.map((icon) => (
          <button key={icon} onClick={() => send(icon)}>
            {icon}
          </button>
        ))}
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          send(String(new FormData(event.currentTarget).get("message")));
          event.currentTarget.reset();
        }}
      >
        <input
          name="message"
          placeholder="Nhập tin nhắn…"
          aria-label="Tin nhắn"
          maxLength={200}
          required
        />
        <button className="tool" aria-label="Gửi">
          <Send />
        </button>
      </form>
    </div>
  );
}
