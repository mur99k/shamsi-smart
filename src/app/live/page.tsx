"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BatteryCharging, Cable, Sun, TriangleAlert, Zap } from "lucide-react";
import { useSolar } from "@/components/dashboard/SolarProvider";

interface Frame {
  solarProductionW: number;
  consumptionW: number;
  batteryLevelPercent: number | null;
}

function fmt(ms: number) {
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}ث`;
  const m = Math.floor(s / 60);
  return `${m}د ${s % 60}ث`;
}

export default function LiveStage() {
  const { lang } = useSolar();
  const ar = lang === "ar";
  const [reading, setReading] = useState<Frame | null>(null);
  const [ageMs, setAgeMs] = useState<number | null>(null);
  const [connected, setConnected] = useState(false);
  const [now, setNow] = useState("--:--:--");
  const receivedAt = useRef(0);

  useEffect(() => {
    const clock = setInterval(() => {
      setNow(new Date().toLocaleTimeString(ar ? "ar-SA" : "en-GB", { hour12: false }));
      if (receivedAt.current) setAgeMs(Date.now() - receivedAt.current);
    }, 1000);
    return () => clearInterval(clock);
  }, [ar]);

  useEffect(() => {
    const source = new EventSource("/api/stream");
    const apply = (payload: { latest: Frame | null; ageMs: number | null }) => {
      if (!payload?.latest) { setReading(null); setAgeMs(null); return; }
      setReading(payload.latest);
      if (payload.latest && payload.ageMs !== null) {
        receivedAt.current = Date.now() - payload.ageMs;
        setAgeMs(payload.ageMs);
      }
    };
    source.addEventListener("hello", () => setConnected(true));
    source.addEventListener("reading", e => apply(JSON.parse((e as MessageEvent).data)));
    source.addEventListener("age", e => apply(JSON.parse((e as MessageEvent).data)));
    source.onerror = () => setConnected(false);
    source.onopen = () => setConnected(true);
    return () => source.close();
  }, []);

  const fresh = !!reading && ageMs !== null && ageMs < 15000;
  const net = reading ? reading.solarProductionW - reading.consumptionW : 0;
  const state = !reading ? "waiting" : !fresh ? "stale" : net > 5 ? "surplus" : net < -5 ? "shortage" : "balanced";
  const pct = reading?.batteryLevelPercent;

  const accent = state === "shortage" ? "#f87171" : state === "balanced" ? "#7dd3fc" : "#46d39a";

  return (
    <section className="kiosk">
      <h1 className="sr-only">SolarWise — {ar ? "العرض المباشر" : "Live stage"}</h1>
      <div className="kiosk-glow" aria-hidden="true" />

      <header className="kiosk-head">
        <div className="kiosk-brand">
          <span className="kiosk-dot" style={{ background: connected ? "#46d39a" : "#f59e0b" }} aria-hidden="true" />
          <strong>SolarWise</strong>
          <span className="kiosk-sep" aria-hidden="true" />
          <span className="kiosk-muted">{ar ? "العرض المباشر" : "Live stage"}</span>
        </div>
        <div className="kiosk-head-right">
          <span className="kiosk-clock" dir="ltr">{now}</span>
          <Link className="kiosk-link" href="/dashboard">{ar ? "لوحة التحكم" : "Dashboard"}</Link>
        </div>
      </header>

      <div className="kiosk-hero">
        <p className="kiosk-eyebrow">{ar ? "الإنتاج الآن" : "Production now"}</p>
        <div className="kiosk-number" style={{ color: accent }} dir="ltr">
          {fresh && reading ? Math.round(reading.solarProductionW) : "—"}
          <span className="kiosk-unit">W</span>
        </div>

        <div className="kiosk-state" style={{ borderColor: accent, color: accent }}>
          {state === "waiting" && <>{ar ? "بانتظار ESP32" : "Waiting for ESP32"}</>}
          {state === "stale" && <><TriangleAlert size={14} /> {ar ? "قراءة قديمة" : "Stale reading"}</>}
          {state === "surplus" && <><Zap size={14} /> {ar ? "فائض" : "Surplus"}</>}
          {state === "balanced" && <>{ar ? "متوازن" : "Balanced"}</>}
          {state === "shortage" && <>{ar ? "عجز" : "Shortage"}</>}
        </div>

        <div className="kiosk-flow" aria-hidden="true">
          <span className="kiosk-node"><Sun size={18} /></span>
          <span className={`kiosk-wire ${fresh ? "on" : ""}`} />
          <span className="kiosk-node"><Cable size={18} /></span>
          <span className={`kiosk-wire ${fresh ? "on" : ""}`} />
          <span className="kiosk-node"><BatteryCharging size={18} /></span>
        </div>
      </div>

      <div className="kiosk-grid">
        <div className="kiosk-cell">
          <span>{ar ? "الاستهلاك" : "Consumption"}</span>
          <strong dir="ltr">{fresh && reading ? `${Math.round(reading.consumptionW)} W` : "—"}</strong>
        </div>
        <div className="kiosk-cell">
          <span>{ar ? "الصافي" : "Net"}</span>
          <strong dir="ltr" style={{ color: fresh ? accent : undefined }}>
            {fresh ? `${net > 0 ? "+" : ""}${Math.round(net)} W` : "—"}
          </strong>
        </div>
        <div className="kiosk-cell">
          <span>{ar ? "البطارية" : "Battery"}</span>
          <strong dir="ltr">{fresh && pct !== null && pct !== undefined ? `${Math.round(pct)} %` : "—"}</strong>
        </div>
        <div className="kiosk-cell">
          <span>{ar ? "آخر تحديث" : "Last update"}</span>
          <strong dir="ltr">{fresh && ageMs !== null ? fmt(ageMs) : "—"}</strong>
        </div>
      </div>

      <footer className="kiosk-foot">
        <span>{ar ? "بث مباشر عبر SSE — بلا بيانات وهمية" : "Live over SSE — no invented data"}</span>
        <span className="kiosk-muted">{ar ? "SAIF 2026" : "SAIF 2026"}</span>
      </footer>
    </section>
  );
}
