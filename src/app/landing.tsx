"use client";
import { useEffect, useState, useRef } from "react";

type Day = { date: string; count: number; level: number };
export default function Landing() {
  const [days, setDays] = useState<Day[]>([]);
  const [number, setNumber] = useState(2);
  const [done, setDone] = useState(false);
  const [flat, setFlat] = useState(false);
  const [sound, setSound] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/contributions", { signal: controller.signal }).then(r => r.ok ? r.json() : []).then(setDays).catch(() => {});
    return () => controller.abort();
  }, []);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setNumber(10); setDone(true); return; }
    let n = 2;
    const timer = window.setInterval(() => {
      n++;
      setNumber(n);
      if (n === 10) { clearInterval(timer); setDone(true); }
    }, 230);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    const ctx = audio.current;
    if (!sound || !ctx || ctx.state !== "running") return;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = "triangle"; osc.frequency.setValueAtTime(1400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(350, ctx.currentTime + .045);
    gain.gain.setValueAtTime(.065, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .055);
    osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + .06);
  }, [number, sound]);
  async function toggleSound() {
    if (sound) { setSound(false); return; }
    try { audio.current ??= new AudioContext(); await audio.current.resume(); setSound(true); } catch {}
  }
  useEffect(() => () => { void audio.current?.close(); audio.current = null; }, []);
  const offset = days.length ? new Date(days[0].date + "T00:00:00Z").getUTCDay() : 0;
  const cells = days.map((day, i) => ({ ...day, week: Math.floor((i + offset) / 7), row: (i + offset) % 7 }));
  const colors = ["#161c19", "#0e4429", "#006d32", "#26a641", "#39d353"];
  return <main className="landing">
    <div className={"graph-background " + (flat ? "flat" : "")} aria-hidden="true">
      <svg viewBox={flat ? "0 0 850 145" : "0 0 850 340"} className="contribution-graph">
        {cells.slice().sort((a,b) => a.row-b.row || a.week-b.week).map(d => {
          const x = 25 + d.week * 14 + (flat ? 0 : d.row * 8);
          const y = flat ? 25 + d.row * 14 : 105 + d.week * 2.6 + d.row * 9;
          const h = d.count ? 5 + Math.min(72, Math.sqrt(d.count) * 9) : 2;
          const c = colors[Math.max(0, Math.min(4, d.level))];
          return flat ? <rect key={d.date} x={x} y={y} width="11" height="11" rx="2" fill={c}/> : <g key={d.date}>
            <path d={`M${x} ${y-h} l10 2 v${h} l-10 -2 Z`} fill={c}/>
            <path d={`M${x+10} ${y-h+2} l7 -5 v${h} l-7 5 Z`} fill={c} opacity=".62"/>
            <path d={`M${x} ${y-h} l7 -5 10 2 -7 5 Z`} fill={c} stroke="#ffffff" strokeOpacity=".08"/>
          </g>;
        })}
      </svg>
    </div>
    <h1 className="wordmark" aria-label="i ship 10x">i ship <span className={"multiplier " + (done ? "settled" : "")}><span key={number} className="digit">{number}x</span></span></h1>
    <div className="controls">
      <button type="button" onClick={() => setFlat(v => !v)} aria-label="Toggle contribution graph view">{flat ? "3D" : "2D"}</button>
      <button type="button" onClick={toggleSound} aria-pressed={sound}>{sound ? "sound on" : "sound off"}</button>
    </div>
  </main>;
}
