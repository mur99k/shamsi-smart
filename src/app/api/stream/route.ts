import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Server-sent events: pushes the latest accepted ESP32 reading the moment it
 *  changes, plus a heartbeat so the age counter stays truthful between reads.
 *  This needs a long-lived process — it is why the VPS deployment exists. */
export async function GET(request: Request) {
  const encoder = new TextEncoder();
  let timer: ReturnType<typeof setInterval> | null = null;
  let heartbeat: ReturnType<typeof setInterval> | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const close = () => {
        if (timer) clearInterval(timer);
        if (heartbeat) clearInterval(heartbeat);
        try { controller.close(); } catch { /* already closed */ }
      };

      let lastStamp = -1;
      let lastAgeBucket = -1;

      const push = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };

      const tick = () => {
        const latest = globalThis.__solarLatestTelemetry ?? null;
        const stamp = latest?.receivedAt ?? 0;
        const ageMs = latest ? Date.now() - latest.receivedAt : null;

        if (stamp !== lastStamp) {
          lastStamp = stamp;
          lastAgeBucket = ageMs === null ? -1 : Math.floor(ageMs / 5000);
          push("reading", { latest, ageMs, at: Date.now() });
          return;
        }
        // Same reading: refresh the age once every 5s so the UI never lies.
        const bucket = ageMs === null ? -1 : Math.floor(ageMs / 5000);
        if (bucket !== lastAgeBucket) {
          lastAgeBucket = bucket;
          push("age", { latest, ageMs, at: Date.now() });
        }
      };

      push("hello", { ok: true, at: Date.now() });
      tick();
      timer = setInterval(tick, 1000);
      heartbeat = setInterval(() => {
        try { controller.enqueue(encoder.encode(": ping\n\n")); } catch { close(); }
      }, 15000);

      request.signal.addEventListener("abort", close);
    },
    cancel() {
      if (timer) clearInterval(timer);
      if (heartbeat) clearInterval(heartbeat);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

export async function HEAD() {
  return NextResponse.json({ ok: true, endpoint: "GET /api/stream (SSE)" });
}
