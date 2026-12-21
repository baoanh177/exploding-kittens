import { useEffect, useRef, useState, type CSSProperties } from "react";

type Props = {
  direction: 1 | -1;
  pending: boolean;
  quiet: boolean;
};

export function ReverseEffect({ direction, pending, quiet }: Props) {
  const previous = useRef({ direction, pending });
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const before = previous.current;
    previous.current = { direction, pending };
    // Only animate a resolved Reverse, never initial sync, a blocked play or a board reset.
    const resolved = before.pending && !pending && before.direction !== direction;
    const frame = requestAnimationFrame(() => setVisible(resolved));
    const timer = resolved ? setTimeout(() => setVisible(false), 1800) : undefined;
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, [direction, pending]);

  if (!visible) return null;
  return (
    <div
      className="reverse-ring"
      aria-hidden="true"
      data-direction={direction}
      data-static={quiet || undefined}
    >
      <svg className="reverse-track" width="100%" height="100%" fill="none">
        <ellipse cx="50%" cy="50%" rx="50%" ry="50%" />
        <ellipse cx="50%" cy="50%" rx="50%" ry="50%" />
      </svg>
      {Array.from({ length: 16 }, (_, i) => (
        <span key={i} className="reverse-arrow" style={{ "--start": i * 6.25 + "%" } as CSSProperties}>
          <svg viewBox="0 0 32 20">
            <path d="M2 7h17l-5-5h8l9 8-9 8h-8l5-5H2Z" />
          </svg>
        </span>
      ))}
    </div>
  );
}
