import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { api } from "../api.js";
import { HISTORY } from "../lib.js";
import { HISTORY_KEYS, LIVE_KEYS, warnOnce } from "../metrics.js";

const POLL_MS = 1000; // how often to ask Python for stats
const EASE = 5;       // display smoothing: higher = snappier, lower = smoother

// Everything below is derived from METRICS (src/metrics.js): no per-metric code lives here.
const blank = () => Array(HISTORY).fill(0);
const zeros = () => Object.fromEntries(LIVE_KEYS.map((k) => [k, 0]));
const initialHist = () => Object.fromEntries(HISTORY_KEYS.map((k) => [k, blank()]));
const push = (series, v) => [...series.slice(1), v];
const IDLE = { ok: null, polls: 0, errors: 0, latency: 0, lastAt: null };

const StatsContext = createContext(null);
export const useStats = () => useContext(StatsContext);

export function StatsProvider({ enabled, children }) {
  const target = useRef(zeros()); // latest value from Python
  const disp = useRef(zeros());   // smoothed value actually drawn
  const subs = useRef(new Set());
  const seen = useRef(new Set()); // info keys pages have asked for (used by the Debug page)

  const [hist, setHist] = useState(initialHist); // { cpu: [45 numbers], ... }
  const [info, setInfo] = useState({});          // flat "group.Label" -> text
  const [ifaces, setIfaces] = useState([]);
  const [peak, setPeak] = useState({});          // { cpu: 87, down: 1.2e6, ... }
  const [raw, setRaw] = useState(null);          // last payload exactly as received
  const [status, setStatus] = useState(IDLE);    // connection health
  const [ready, setReady] = useState(false);

  // Smoothing loop
  useEffect(() => {
    let raf, last = performance.now();
    const frame = (now) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const ease = 1 - Math.exp(-EASE * dt);
      for (const k in disp.current) disp.current[k] += (target.current[k] - disp.current[k]) * ease;
      subs.current.forEach((s) => s.fn(disp.current[s.key] ?? 0));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Polling loop
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false, timer;

    // Turn one stats payload into state.
    const ingest = (s) => {
      const vals = {};
      for (const k of LIVE_KEYS) {
        // A missing or non-numeric field keeps its last value instead of becoming NaN.
        const n = Number(s[k]);
        if (Number.isFinite(n)) target.current[k] = n;
        else warnOnce(`stats payload has no number for "${k}"`);
        vals[k] = target.current[k];
      }
      setPeak((p) => Object.fromEntries(LIVE_KEYS.map((k) => [k, Math.max(p[k] ?? 0, vals[k])])));
      setHist((h) => Object.fromEntries(HISTORY_KEYS.map((k) => [k, push(h[k], vals[k])])));
      setInfo((i) => ({ ...i, ...s.netstats }));
      setIfaces(s.ifaces || []);
      setRaw(s);
      setReady(true);
    };

    const poll = async () => {
      const t0 = performance.now();
      const s = await api("stats").catch(() => null);
      if (cancelled) return;
      if (s) ingest(s);
      setStatus((p) => ({
        ok: !!s,
        polls: p.polls + 1,
        errors: p.errors + (s ? 0 : 1),
        latency: performance.now() - t0,
        lastAt: Date.now(),
      }));
      timer = setTimeout(poll, POLL_MS);
    };
    poll();
    return () => { cancelled = true; clearTimeout(timer); };
  }, [enabled]);

  const subscribe = useCallback((key, fn) => {
    if (!(key in disp.current)) warnOnce(`"${key}" is not defined in METRICS (src/metrics.js)`);
    const sub = { key, fn };
    subs.current.add(sub);
    fn(disp.current[key] ?? 0); // paint immediately so remounted pages don't flash zero
    return () => { subs.current.delete(sub); };
  }, []);

  // Read one text value from netstats. Records the lookup so the Debug page can report gaps.
  const get = useCallback((key, fallback = "-") => {
    seen.current.add(key);
    return info[key] ?? fallback;
  }, [info]);

  const value = useMemo(
    () => ({ hist, info, get, seen, ifaces, peak, raw, status, ready, subscribe }),
    [hist, info, get, ifaces, peak, raw, status, ready, subscribe]
  );
  return <StatsContext.Provider value={value}>{children}</StatsContext.Provider>;
}

// Calls `apply(easedValue)` every animation frame while the component is mounted.
export function useDisplayValue(key, apply) {
  const { subscribe } = useStats();
  const ref = useRef(apply);
  useEffect(() => { ref.current = apply; });
  useLayoutEffect(() => subscribe(key, (v) => ref.current(v)), [key, subscribe]);
}
