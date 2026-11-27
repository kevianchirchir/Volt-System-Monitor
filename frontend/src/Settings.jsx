import { useEffect, useState } from "react";
import { MINB, PRESETS, hsv2hex } from "./lib.js";

const HUE_GRADIENT = "linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)";

export function Settings({ accent: a }) {
  // Text box edits locally; committed on blur/Enter (like a native "change" event)
  const [text, setText] = useState(a.hex);
  useEffect(() => setText(a.hex), [a.hex]);

  const commit = () => {
    if (text === a.hex) return;
    let t = text.trim();
    if (!t.startsWith("#")) t = "#" + t;
    if (/^#[0-9a-f]{6}$/i.test(t)) a.setHex(t.toUpperCase());
    else a.flag("Invalid hex");
  };

  return (
    <section className="page on">
      <h1>Settings</h1>
      <div className="card" style={{ flex: "0 0 auto" }}>
        <div className="h">ACCENT COLOR</div>
        <div className="sub" style={{ marginTop: 2 }}>
          Recolors the glowing text, rings and charts. Changes preview live; press Save to keep them.
        </div>
        <div className="sw">
          {PRESETS.map((c) => (
            <button key={c} className={c === a.hex ? "on" : ""} style={{ background: c }} aria-label={c} onClick={() => a.setHex(c)} />
          ))}
        </div>
        <div className="sl"><span>Hue</span>
          <input type="range" min="0" max="1000" value={a.hue * 1000} style={{ "--g": HUE_GRADIENT }}
            onChange={(e) => a.patch({ hue: e.target.value / 1000 })} />
        </div>
        <div className="sl"><span>Saturation</span>
          <input type="range" min="0" max="1000" value={a.sat * 1000}
            style={{ "--g": `linear-gradient(90deg,${hsv2hex(a.hue, 0, a.bri)},${hsv2hex(a.hue, 1, a.bri)})` }}
            onChange={(e) => a.patch({ sat: e.target.value / 1000 })} />
        </div>
        <div className="sl"><span>Brightness</span>
          <input type="range" min="0" max="1000" value={((a.bri - MINB) / (1 - MINB)) * 1000}
            style={{ "--g": `linear-gradient(90deg,${hsv2hex(a.hue, a.sat, MINB)},${hsv2hex(a.hue, a.sat, 1)})` }}
            onChange={(e) => a.patch({ bri: MINB + ((1 - MINB) * e.target.value) / 1000 })} />
        </div>
        <div className="act">
          <span className="h">HEX</span>
          <input type="text" maxLength={7} value={text} onChange={(e) => setText(e.target.value)}
            onBlur={commit} onKeyDown={(e) => e.key === "Enter" && commit()} />
          <span className="sp">{a.status}</span>
          <button className="btn" onClick={a.reset}>Reset</button>
          <button className="btn p" onClick={a.save}>Save</button>
        </div>
      </div>
    </section>
  );
}
