import { useRef } from "react";
import { useDisplayValue, useStats } from "./context/StatsContext.jsx";
import { clamp } from "./lib.js";
import { metric } from "./metrics.js";

// ── Layout helpers ───────────────────────────────────────────────────────────
export const Page = ({ title, children }) => (
  <section className="page on">
    <h1>{title}</h1>
    {children}
  </section>
);

// cols: "c3" | "c12" | "c32" | "c2"  (see styles.css)   fill: stretch to the bottom
export const Row = ({ cols, fill, children }) => (
  <div className={`row ${cols}${fill ? " fill" : ""}`}>{children}</div>
);

export const Card = ({ title, style, children }) => (
  <div className="card" style={style}>
    <div className="h">{title}</div>
    {children}
  </div>
);

// ── Data components: each takes a metric id from src/metrics.js ──────────────

// Ring gauge. Title and caption default to the metric's own; props override them.
export function Gauge({ id, title, caption }) {
  const m = metric(id);
  const max = m.max || 100;
  const arc = useRef(null), num = useRef(null);
  useDisplayValue(id, (raw) => {
    const v = clamp(raw, 0, max);
    arc.current.setAttribute("stroke-dasharray", `${(v / max) * 99.99} 100`);
    num.current.textContent = v.toFixed(0);
  });
  return (
    <Card title={title ?? m.title}>
      <div className="gauge">
        <svg viewBox="0 0 120 120">
          <circle className="t" cx="60" cy="60" r="46" />
          <circle ref={arc} className="a" cx="60" cy="60" r="46" pathLength="100" />
        </svg>
        <b><span><i ref={num} /><small>{m.unit}</small></span></b>
      </div>
      <div className="cap" style={{ marginTop: 2 }}>{caption ?? m.caption}</div>
    </Card>
  );
}

// A live number as text, formatted by its type (e.g. "1.20 MB/s").
export function Value({ id, className }) {
  const ref = useRef(null);
  const { fmt } = metric(id);
  useDisplayValue(id, (v) => { ref.current.textContent = fmt(v); });
  return <div ref={ref} className={className} />;
}

// Label/value rows read from netstats keys named "<group>.<label>".
export function Rows({ group, keys, tight }) {
  const { get } = useStats();
  return (
    <div className={tight ? "rows tight" : "rows"}>
      {keys.map((k) => (
        <div key={k}><span>{k}</span><em>{get(`${group}.${k}`)}</em></div>
      ))}
    </div>
  );
}
