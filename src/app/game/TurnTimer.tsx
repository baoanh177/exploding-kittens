import { useEffect, useState } from "react";
import type { MatchView } from "../../match";

type Props = {
  clock: MatchView["turnClock"];
  turnsLeft: number;
  now: number;
  name: string;
};

export function TurnTimer({ clock, now, name, turnsLeft }: Props) {
  const until = clock && "until" in clock ? clock.until : undefined;
  const duration = clock && "durationMs" in clock ? clock.durationMs : 30000;
  const [tick, setTick] = useState({ now, elapsed: 0 });
  useEffect(() => {
    if (until === undefined) return;
    const start = performance.now();
    const interval = setInterval(() => {
      const elapsed = performance.now() - start;
      setTick({ now, elapsed });
      if (now + elapsed >= until) clearInterval(interval);
    }, 100);
    return () => clearInterval(interval);
  }, [until, now]);

  const paused = clock && "pausedMs" in clock;
  const left = paused
    ? clock.pausedMs
    : (until ?? now + duration) - now - (tick.now === now ? tick.elapsed : 0);
  const fraction = Math.min(1, Math.max(0, left / duration));
  const seconds = Math.max(0, Math.ceil(left / 1000));
  return (
    <div
      className="turn-timer"
      role="timer"
      aria-label={`Lượt ${name}${turnsLeft > 1 ? ", còn 2 lượt" : ""}${clock ? ", còn " + seconds + " giây" : ""}${paused ? ", tạm dừng" : ""}`}
      data-paused={paused || undefined}
      data-urgent={(clock && seconds <= 5) || undefined}
    >
      <svg className="turn-ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="50" stroke="#18130e" strokeWidth="10" />
        <circle cx="50" cy="50" r="50" stroke="#fff4d7" strokeWidth="6" />
        <circle
          cx="50"
          cy="50"
          r="50"
          pathLength="100"
          stroke="var(--timer-color)"
          strokeWidth="6"
          strokeDasharray={`${fraction * 79} 100`}
          transform="rotate(128 50 50)"
        />
      </svg>
      {turnsLeft > 1 && <span className="attack-turns">2 lượt</span>}
    </div>
  );
}
