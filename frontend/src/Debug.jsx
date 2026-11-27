import { useStats } from "./context/StatsContext.jsx";
import { LIVE_KEYS, metric } from "./metrics.js";
import { Card, Page, Row } from "./ui.jsx";

const RESERVED = ["ifaces", "netstats"]; // payload keys that aren't metrics

const KV = ({ k, v, warn, dim }) => (
  <div>
    <span className={dim ? "dim" : undefined}>{k}</span>
    <em className={warn ? "warn" : undefined}>{v}</em>
  </div>
);

const list = (items) => (items.length ? items.join(", ") : "none");

export default function Debug() {
  const { status, raw, info, peak, seen } = useStats();
  const payload = raw ?? {};

  const missingMetrics = LIVE_KEYS.filter((k) => !Number.isFinite(payload[k]));
  const unregistered = Object.keys(payload).filter((k) => !LIVE_KEYS.includes(k) && !RESERVED.includes(k));
  const infoKeys = Object.keys(info).sort();
  const shown = seen.current;
  const missingInfo = [...shown].filter((k) => !(k in info)).sort();
  const unused = infoKeys.filter((k) => !shown.has(k));

  const state = status.ok === null ? "Waiting for first reply" : status.ok ? "Live" : "No data: backend not responding";

  return (
    <Page title="Debug">
      <div className="dbg">
        <Row cols="c2">
          <Card title="CONNECTION">
            <div className="rows tight">
              <KV k="State" v={state} warn={status.ok === false} />
              <KV k="Polls / errors" v={`${status.polls} / ${status.errors}`} warn={status.errors > 0} />
              <KV k="Round trip" v={`${status.latency.toFixed(0)} ms`} />
              <KV k="Last update" v={status.lastAt ? new Date(status.lastAt).toLocaleTimeString() : "-"} />
              <KV k="Payload size" v={`${raw ? JSON.stringify(raw).length : 0} chars`} />
            </div>
          </Card>
          <Card title="PROBLEMS">
            <div className="rows tight">
              <KV k="Metrics missing from payload" v={list(missingMetrics)} warn={missingMetrics.length > 0} />
              <KV k="Payload keys not in METRICS" v={list(unregistered)} warn={unregistered.length > 0} />
              <KV k="Info keys shown but missing" v={list(missingInfo)} warn={missingInfo.length > 0} />
              <KV k="Info keys no page has shown" v={unused.length ? `${unused.length} (dimmed below)` : "none"} />
            </div>
            <div className="sub" style={{ marginTop: 8 }}>
              Info checks only cover pages opened this session.
            </div>
          </Card>
        </Row>

        <Row cols="c2">
          <Card title="LIVE METRICS">
            <div className="rows tight">
              {LIVE_KEYS.map((k) => {
                const m = metric(k);
                const v = payload[k];
                const ok = Number.isFinite(v);
                return (
                  <KV
                    key={k}
                    k={`${k} (${m.type}${m.history ? ", history" : ""})`}
                    v={ok ? `${m.fmt(v)}   peak ${m.fmt(peak[k] ?? 0)}` : "missing"}
                    warn={!ok}
                  />
                );
              })}
            </div>
          </Card>
          <Card title="INFO KEYS (netstats)">
            <div className="rows tight">
              {infoKeys.length === 0 && <KV k="No keys received yet" v="-" />}
              {infoKeys.map((k) => <KV key={k} k={k} v={String(info[k])} dim={!shown.has(k)} />)}
            </div>
          </Card>
        </Row>

        <Card title="RAW PAYLOAD">
          <pre>{raw ? JSON.stringify(raw, null, 2) : "Nothing received yet."}</pre>
        </Card>
      </div>
    </Page>
  );
}
