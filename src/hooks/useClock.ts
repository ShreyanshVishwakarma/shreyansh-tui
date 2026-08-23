import { useEffect, useState } from "react";

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function useClock(intervalMs = 30_000): string {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
}
