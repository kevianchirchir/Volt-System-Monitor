
//  ADD A TEXT ROW
//    1. Python: put it inside netstats               "gpu.Fan speed": "1200 RPM"
//    2. A page: add "Fan speed" to the list         <Rows group="gpu" keys={[..., "Fan speed"]} />
//
//  Not showing up? Open the Debug page: it lists what actually arrived,
//  what is missing, and what no page is displaying.
// ─────────────────────────────────────────────────────────────────────────────
import { pct, speed } from "./lib.js";

// How each kind of number is formatted.
//   max   value that fills a gauge / chart (0 = auto-scale to the data)
//   floor smallest auto-scale ceiling, so a quiet chart doesn't look jumpy
//   unit  small suffix shown on gauges
export const TYPES = {
  percent: { fmt: pct, unit: "%", max: 100 },
  speed: { fmt: speed, unit: "", max: 0, floor: 64 * 1024 },
  frequency: {
    fmt: (v) => v >= 1000 ? `${(v / 1000).toFixed(2)} GHz` : `${v.toFixed(0)} MHz`,
    unit: "GHz",
    max: 0,
  },
  count: { fmt: (v) => v.toFixed(0), unit: "", max: 0 },
  temp: { fmt: (v) => v.toFixed(0) + " °C", unit: "°C", max: 100 },
};

// Every live number. `history: true` keeps a rolling series so <Chart> can draw it.
export const METRICS = {
  cpu_usage: { type: "percent", title: "CPU Usage", caption: "Processor load", history: true },
  cpu_frequency: { type: "frequency", title: "CPU Frequency", caption: "Frequency" },
  cpu_cores: { type: "count", title: "CPU Cores", caption: "Physical cores" },
  cpu_logical_core: { type: "count", title: "CPU Threads", caption: "Logical processors" },
  memory_count: {type: "count", title: "Memory", caption: "Amount of Memory"},
  memory_usage: { type: "percent", title: "RAM Usage", caption: "RAM in use", history: true },
  disk_usage: { type: "percent", title: "DISK", caption: "Space used" },
  gpu_usage: { type: "percent", title: "GPU", caption: "Graphics load", history: true },
  gpu_temperature:  { type: "temp", title: "GPU Temperature", caption: "Temperature of GPU"},
  gpu_memory: {type: "count", title: "GPU Memory", caption: "VRAM"},
  down: { type: "speed", title: "DOWNLOAD", history: true },
  up: { type: "speed", title: "UPLOAD", history: true },

};

export const LIVE_KEYS = Object.keys(METRICS);
export const HISTORY_KEYS = LIVE_KEYS.filter((k) => METRICS[k].history);

const warned = new Set();
export const warnOnce = (msg) => {
  if (warned.has(msg)) return;
  warned.add(msg);
  console.warn("[volt] " + msg);
};

//Metric Definition
export function metric(key) {
  const m = METRICS[key];
  if (!m) {
    warnOnce(`"${key}" is not defined in METRICS (src/metrics.js)`);
    return { key, ...TYPES.percent, title: key };
  }
  return { key, ...TYPES[m.type], ...m };
}
