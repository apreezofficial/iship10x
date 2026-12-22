"use client";
import { useCallback, useEffect, useState, useRef } from "react";

import { ProjectColumns } from "./project-columns";

type Day = { date: string; count: number; level: number };
const SWEEP_MS = 760;
const MULTIPLIER_STEPS = [2, 5, 9, 10] as const;

function ClockMultiplier({ tick }: { tick: () => void }) {
  const [number, setNumber] = useState(2);
  const [running, setRunning] = useState(false);
  useEffect(() => {
    let frame = 0;
    let start: number | undefined;
    let last = 2;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function animate(now: number) {
      if (reduced) { setNumber(10); return; }
      if (start === undefined) { start = now; setRunning(true); tick(); }
      const progress = Math.min(1, (now - start) / SWEEP_MS);
      const next = MULTIPLIER_STEPS[Math.min(MULTIPLIER_STEPS.length - 1, Math.floor(progress * (MULTIPLIER_STEPS.length - 1)))];
      if (next !== last) { last = next; setNumber(next); tick(); }
      if (progress < 1) frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [tick]);
  return <span className={"multiplier" + (running ? " sweeping" : "")}>
    <span className="clock-arm"><span className="digit">{number}x</span></span>
  </span>;
}
export default function Landing() {
  const [days, setDays] = useState<Day[]>([]);
  const [year, setYear] = useState<number | null>(null);
  const [focusedDate, setFocusedDate] = useState<string | null>(null);
  const [help, setHelp] = useState(false);
  const [graphStatus, setGraphStatus] = useState<"loading" | "ready" | "error">("loading");
  const cellRefs = useRef(new Map<string, SVGGElement>());
  const soundEnabled = useRef(true);
  const lastHover = useRef(0);
  const [flat, setFlat] = useState(false);
  const [selected, setSelected] = useState<Day | null>(null);
  const [activity, setActivity] = useState<{title:string;url:string;repo:string}[]>([]);
  const [status, setStatus] = useState("");
  useEffect(() => {
    if (!selected) return;
    const controller = new AbortController();
    fetch("/api/activity?date="+selected.date,{signal:controller.signal}).then(async r=>{if(!r.ok) throw new Error();const items = await r.json(); if (!controller.signal.aborted) { setActivity(items); setStatus("ready"); }}).catch(()=>{if(!controller.signal.aborted)setStatus("error");});
    return ()=>controller.abort();
  },[selected]);
  const [sound, setSound] = useState(true);
  const audio = useRef<AudioContext | null>(null);
  const playTick = useCallback((kind: "hover" | "select" | "clock" = "select") => {
    const ctx = audio.current;
    if (!soundEnabled.current || !ctx || ctx.state !== "running") return;
    if (kind === "hover") {
      if (ctx.currentTime - lastHover.current < .07) return;
      lastHover.current = ctx.currentTime;
    }
    const t = ctx.currentTime;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(kind === "select" ? 950 : 1600, t);
    oscillator.frequency.exponentialRampToValueAtTime(kind === "select" ? 160 : 340, t + .035);
    gain.gain.setValueAtTime(kind === "hover" ? .018 : .065, t);
    gain.gain.exponentialRampToValueAtTime(.0001, t + .048);
    oscillator.connect(gain); gain.connect(ctx.destination);
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    oscillator.start(t); oscillator.stop(t + .05);
  }, []);

  const unlockAudio = useCallback(async () => {
    if (!soundEnabled.current) return;
    try {
      audio.current ??= new AudioContext();
      const context = audio.current;
      if (context.state !== "running") await context.resume();
    } catch { /* Audio may be blocked until the first user gesture. */ }
  }, []);

  // Enabled by default. Attempt autoplay, then unlock on a genuine gesture
  // on browsers that require transient user activation.
  useEffect(() => {
    void unlockAudio();
    const unlock = () => {
      if (!soundEnabled.current || audio.current?.state === "running") return;
      void unlockAudio().then(() => playTick());
    };
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    return () => {
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("keydown", unlock, true);
      const context = audio.current;
      audio.current = null;
      if (context && context.state !== "closed") void context.close().catch(() => {});
    };
  }, [unlockAudio, playTick]);

  const choose = useCallback((day: Day, audible = true) => {
    if (audible) playTick();
    setFocusedDate(day.date);
    if (selected?.date === day.date) return;
    setActivity([]); setStatus("loading"); setSelected(day);
  }, [selected, playTick]);

  const changeYear = useCallback((next: number | null) => {
    if (next === year) return;
    playTick();
    setDays([]); setSelected(null); setFocusedDate(null); setGraphStatus("loading"); setYear(next);
  }, [year, playTick]);

  useEffect(() => {
    const controller = new AbortController();
    const url = "/api/contributions" + (year === null ? "" : "?year=" + year);
    fetch(url, { signal: controller.signal }).then(async r => {
      if (!r.ok) throw new Error("Unavailable");
      const data: Day[] = await r.json();
      if (!controller.signal.aborted) { setDays(data); setGraphStatus("ready"); }
    }).catch(() => { if (!controller.signal.aborted) setGraphStatus("error"); });
    return () => controller.abort();
  }, [year]);
  const clockTick = useCallback(() => playTick("clock"), [playTick]);
  const toggleSound = useCallback(async () => {
    if (soundEnabled.current) { soundEnabled.current = false; setSound(false); return; }
    soundEnabled.current = true;
    setSound(true);
    await unlockAudio();
    playTick();
  }, [playTick, unlockAudio]);
  const activeDate = focusedDate ?? days.at(-1)?.date ?? null;
  const move = useCallback((key: string) => {
    if (!days.length) return;
    const current = Math.max(0, days.findIndex(day => day.date === activeDate));
    const delta = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[key] ?? 0;
    const index = key === "Home" ? 0 : key === "End" ? days.length - 1 : Math.max(0, Math.min(days.length - 1, current + delta));
    const next = days[index];
    setFocusedDate(next.date);
    cellRefs.current.get(next.date)?.focus({ preventScroll: true });
    if (next.date !== activeDate) {
      playTick("hover");
      if (selected) choose(next, false);
    }
  }, [days, activeDate, selected, choose, playTick]);
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || (event.target instanceof HTMLElement && (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName)))) return;
      const key = event.key;
      if (key === "Escape") { setSelected(null); setHelp(false); return; }
      if (key === "?") { event.preventDefault(); setHelp(v => !v); return; }
      if (key.toLowerCase() === "m" && !event.repeat) { event.preventDefault(); void toggleSound(); return; }
      if (key.toLowerCase() === "v" && !event.repeat) { event.preventDefault(); setFlat(v => !v); playTick(); return; }
      if (key === "[" || key === "]") {
        event.preventDefault();
        const currentYear = new Date().getUTCFullYear();
        if (key === "[") changeYear(Math.max(2008, (year ?? currentYear) - 1));
        else if (year !== null) changeYear(year + 1 >= currentYear ? null : year + 1);
        return;
      }
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(key)) {
        if (event.target instanceof Element && event.target.closest(".activity-panel")) return;
        event.preventDefault(); move(key); return;
      }
      if (key === "Enter" && !(event.target instanceof Element && event.target.closest("button,a,[role=button]"))) {
        const day = days.find(d => d.date === activeDate);
        if (day) { event.preventDefault(); choose(day); }
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [activeDate, days, year, changeYear, move, choose, toggleSound, playTick]);
  const offset = days.length ? new Date(days[0].date + "T00:00:00Z").getUTCDay() : 0;
  const cells = days.map((day, i) => ({ ...day, week: Math.floor((i + offset) / 7), row: (i + offset) % 7 }));
  const colors = ["var(--contribution-0)", "var(--contribution-1)", "var(--contribution-2)", "var(--contribution-3)", "var(--contribution-4)"];
  return <main className="landing">
    <div className={"graph-background " + (flat ? "flat" : "")} >
      <svg viewBox={flat ? "0 0 850 145" : "0 0 850 340"} className="contribution-graph">
        {cells.slice().sort((a,b) => a.row-b.row || a.week-b.week).map(d => {
          const x = 25 + d.week * 14 + (flat ? 0 : d.row * 8);
          const y = flat ? 25 + d.row * 14 : 105 + d.week * 2.6 + d.row * 9;
          const h = d.count ? 5 + Math.min(72, Math.sqrt(d.count) * 9) : 2;
          const c = colors[Math.max(0, Math.min(4, d.level))];
          return <g key={d.date} className="day-cell" role="button" aria-pressed={selected?.date === d.date} tabIndex={activeDate === d.date ? 0 : -1} ref={element => { if (element) cellRefs.current.set(d.date, element); else cellRefs.current.delete(d.date); }} onFocus={() => setFocusedDate(d.date)} onPointerEnter={event => { if (event.pointerType === "mouse") playTick("hover"); }} aria-label={d.date+": "+d.count+" contributions"} onClick={()=>choose(d)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();choose(d);}}}><title>{d.date} · {d.count} contributions</title>{flat ? <rect x={x} y={y} width="11" height="11" rx="2" fill={c}/> : <g>
            <path d={`M${x} ${y-h} l10 2 v${h} l-10 -2 Z`} fill={c}/>
            <path d={`M${x+10} ${y-h+2} l7 -5 v${h} l-7 5 Z`} fill={c} opacity=".62"/>
            <path d={`M${x} ${y-h} l7 -5 10 2 -7 5 Z`} fill={c} stroke="var(--graph-stroke)" strokeOpacity=".08"/>
          </g>}</g>;
        })}
      </svg>
    </div>
    <div className="hero-content">
      <h1 className="wordmark" aria-label="i ship 10x">i ship <ClockMultiplier tick={clockTick} /></h1>
      <ProjectColumns />
    </div>
    {selected && <aside className="activity-panel"><button onClick={()=>setSelected(null)} className="close-panel" aria-label="Close">×</button><h2>{new Date(selected.date + "T12:00:00Z").toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}</h2><p>{selected.count} contributions</p>{status==="loading"?<p>Loading…</p>:status==="error"?<p>GitHub activity unavailable.</p>:activity.length?activity.map(a=><a className="activity-item" key={a.url} href={a.url} target="_blank" rel="noreferrer"><small>{a.repo}</small><span>{a.title}</span></a>):<p>No matching public activity found.</p>}<p className="coverage">Public activity only. Some older or private activity may be unavailable.</p><a href={"https://github.com/apreezofficial?from="+selected.date+"&to="+selected.date}>View on GitHub ↗</a></aside>}
    <div className="controls">
      {year !== null && <button type="button" onClick={() => changeYear(null)} title="Return to the last 12 months">{year} ↺</button>}
      {graphStatus === "error" && <span role="status">Graph unavailable</span>}
      {graphStatus === "loading" && year !== null && <span role="status">Loading…</span>}
      <button type="button" onClick={() => { setFlat(v => !v); playTick(); }} aria-label="Toggle contribution graph view" title="Change view (V)">{flat ? "3D" : "2D"}</button>
      <button type="button" onClick={toggleSound} aria-pressed={sound} title="Toggle sound (M)">{sound ? "sound on" : "sound off"}</button>
      <button type="button" onClick={() => setHelp(v => !v)} aria-expanded={help} aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)">?</button>
    </div>
    {help && <aside className="shortcut-panel" aria-label="Keyboard shortcuts">
      <button className="close-panel" onClick={() => setHelp(false)} aria-label="Close shortcuts">×</button>
      <h2>Keyboard shortcuts</h2>
      <dl><div><dt>↑ / ↓</dt><dd>Previous / next day</dd></div><div><dt>← / →</dt><dd>Previous / next week</dd></div><div><dt>Home / End</dt><dd>First / last day</dd></div><div><dt>[ / ]</dt><dd>Previous / next year</dd></div><div><dt>Enter / Esc</dt><dd>Open / close daily log</dd></div><div><dt>M</dt><dd>Toggle sound</dd></div><div><dt>V</dt><dd>Toggle 2D / 3D</dd></div></dl>
    </aside>}
  </main>;
}
