"use client";

import { useEffect, useState } from "react";

export function useTime(serverTime: number) {
  const [now, setNow] = useState(serverTime);
  useEffect(() => {
    const started = performance.now();
    const tick = () => setNow(serverTime + performance.now() - started);
    tick();
    const timer = window.setInterval(tick, 350);
    return () => window.clearInterval(timer);
  }, [serverTime]);
  return now;
}

export function remaining(endsAt: string, now: number) {
  const seconds = Math.max(0, Math.ceil((Date.parse(endsAt) - now) / 1000));
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  if (!seconds) return "Ended";
  if (hours >= 24) return `${Math.floor(hours / 24)}d ${hours % 24}h`;
  if (hours) return `${hours}h ${minutes % 60}m`;
  return minutes ? `${minutes}m ${seconds % 60}s` : `${seconds}s`;
}
