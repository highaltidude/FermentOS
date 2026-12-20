import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Maximize } from "lucide-react";
import {
  useGetTapBoard,
  getGetTapBoardQueryKey,
  getGetTapBoardPhotoUrl,
  type TapBoardTap,
  type TapBeer,
  type TapBoardBrew,
} from "@workspace/api-client-react";
import { CartesianGrid, Line, LineChart, ReferenceArea, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { useWakeLock } from "@/lib/boilAlerts";
import { srmToHex } from "@/lib/srmColor";
import { formatDate } from "@/lib/format";
import "./kegerator.css";

const REFRESH_MS = 60_000;
const IDLE_MS = 3_000;
const DAY_MS = 24 * 60 * 60 * 1000;

const track = (n: number) => `repeat(${n}, minmax(0, 1fr))`;

/**
 * Rows and columns for each orientation. Landscape lines the taps up side by
 * side (tall cards), wrapping to more rows past four; portrait stacks them
 * (wide cards), going to two columns past five. The board never scrolls.
 */
function boardGrid(n: number) {
  const count = Math.max(1, n);
  const rowsL = count <= 4 ? 1 : count <= 10 ? 2 : 3;
  const colsL = Math.ceil(count / rowsL);
  const colsP = count <= 5 ? 1 : count <= 12 ? 2 : 3;
  const rowsP = Math.ceil(count / colsP);
  return {
    "--keg-cols-l": track(colsL),
    "--keg-rows-l": track(rowsL),
    "--keg-cols-p": track(colsP),
    "--keg-rows-p": track(rowsP),
  } as React.CSSProperties;
}

function useClock(): string {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15_000);
    return () => clearInterval(t);
  }, []);
  return now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

/** True once the pointer has been still for a while: hides the cursor and controls. */
function useIdle(): boolean {
  const [idle, setIdle] = useState(true);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const wake = () => {
      setIdle(false);
      clearTimeout(t);
      t = setTimeout(() => setIdle(true), IDLE_MS);
    };
    window.addEventListener("pointermove", wake);
    window.addEventListener("pointerdown", wake);
    return () => {
      clearTimeout(t);
      window.removeEventListener("pointermove", wake);
      window.removeEventListener("pointerdown", wake);
    };
  }, []);
  return idle;
}

function useFullscreen(): { active: boolean; supported: boolean; enter: () => void } {
  const [active, setActive] = useState(() => typeof document !== "undefined" && !!document.fullscreenElement);
  useEffect(() => {
    const on = () => setActive(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);
  const supported = typeof document !== "undefined" && !!document.documentElement.requestFullscreen;
  return {
    active,
    supported,
    enter: () => void document.documentElement.requestFullscreen?.().catch(() => {}),
  };
}

const fmt = (n: number | null | undefined, digits: number) => (n == null ? null : n.toFixed(digits));

// Bubbles rising through the beer: [x, radius, seconds to rise, start offset].
// Fixed rather than random so every render of a glass looks the same; each
// tap shifts the offsets so neighbouring glasses don't fizz in step.
const BUBBLES: ReadonlyArray<readonly [number, number, number, number]> = [
  [30, 1.4, 4.2, 0], [38, 1.0, 3.4, 1.6], [45, 1.8, 5.0, 0.7], [52, 1.1, 3.8, 2.9],
  [58, 1.5, 4.6, 1.2], [64, 0.9, 3.1, 3.6], [70, 1.3, 4.4, 2.2], [35, 0.8, 2.9, 4.1],
  [49, 1.2, 3.6, 3.3], [61, 1.7, 5.2, 0.3], [42, 0.9, 3.0, 2.5], [67, 1.0, 3.9, 4.6],
];

/** A pint glass filled with the beer's colour, with a head of foam and rising bubbles. */
function Glass({ srm, seed, bubbles }: { srm: number | null; seed: number; bubbles: boolean }) {
  const color = srmToHex(srm);
  const id = `keg${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const beer = "M14 34 L86 34 L78 142 Q77 146 73 146 L27 146 Q23 146 22 142 Z";
  return (
    <svg viewBox="0 0 100 150" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-fill`} x1="0" x2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.85" />
          <stop offset="0.45" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="0.7" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <path d={beer} />
        </clipPath>
      </defs>
      {/* beer */}
      <path d={beer} fill={`url(#${id}-fill)`} />
      {bubbles && (
        <g clipPath={`url(#${id}-clip)`}>
          {BUBBLES.map(([x, r, dur, offset], i) => (
            <circle
              key={i}
              className="keg-bubble"
              cx={x}
              cy={146}
              r={r}
              style={{
                animationDuration: `${dur}s`,
                animationDelay: `${-((offset + seed * 0.83) % dur)}s`,
              }}
            />
          ))}
        </g>
      )}
      {/* foam */}
      <path
        d="M10 14 Q10 6 20 7 Q26 1 35 5 Q43 0 51 5 Q60 0 67 5 Q76 2 81 8 Q91 7 90 15 L86 36 L14 36 Z"
        fill="#fbf6ea"
      />
      {/* glass outline and shine */}
      <path d="M10 14 L22 142 Q23 146 27 146 L73 146 Q77 146 78 142 L90 14" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="2.5" />
      <path d="M22 44 L29 132" stroke="rgba(255,255,255,0.35)" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

const STAR = "12,2.5 14.9,8.6 21.5,9.4 16.6,13.9 17.9,20.5 12,17.2 6.1,20.5 7.4,13.9 2.5,9.4 9.1,8.6";

/** The 1-10 overall score as five stars, to the nearest half: outlines, then the filled part clipped to the score. */
function Stars({ score }: { score: number }) {
  const id = `keg${useId().replace(/[^a-zA-Z0-9_-]/g, "")}-stars`;
  const stars = Math.min(10, Math.max(0, Math.round(score))) / 2;
  const row = (fill: boolean) =>
    [0, 1, 2, 3, 4].map((i) => (
      <polygon
        key={i}
        points={STAR}
        transform={`translate(${i * 24} 0)`}
        className={fill ? "keg-star-fill" : "keg-star-empty"}
      />
    ));
  return (
    <div className="keg-rating" role="img" aria-label={`Rated ${stars} of 5 stars`}>
      <svg viewBox="0 0 120 24" aria-hidden="true">
        <defs>
          <clipPath id={id}>
            <rect x="0" y="0" width={stars * 24} height="24" />
          </clipPath>
        </defs>
        <g>{row(false)}</g>
        <g clipPath={`url(#${id})`}>{row(true)}</g>
      </svg>
    </div>
  );
}

/**
 * What a card can drop when its text doesn't fit, least important first:
 * the "On tap since" line, then the tasting notes. CSS can't tell when a
 * card's text overflows, so this watches the text block: one more thing goes
 * each time it overflows, and comes back once the spare space (the spacer
 * above the date) could hold it again. The beer's name and numbers stay.
 */
type Droppable = "since" | "notes";

function useCardFit() {
  const textRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const sinceRef = useRef<HTMLDivElement>(null);
  const notesRef = useRef<HTMLDivElement>(null);
  // What was dropped, in order, and how tall it was, so it only comes back when it fits.
  const dropped = useRef<{ kind: Droppable; height: number }[]>([]);
  const [hidden, setHidden] = useState<Droppable[]>([]);

  const check = useCallback(() => {
    const text = textRef.current;
    if (!text) return;
    const list = dropped.current;
    if (text.scrollHeight > text.clientHeight + 1) {
      const candidates: [Droppable, HTMLDivElement | null][] = [["since", sinceRef.current], ["notes", notesRef.current]];
      const next = candidates.find(([kind, el]) => el && !list.some((d) => d.kind === kind));
      if (!next) return;
      dropped.current = [...list, { kind: next[0], height: next[1]!.offsetHeight }];
    } else if (list.length > 0 && (spacerRef.current?.offsetHeight ?? 0) > list[list.length - 1].height + 8) {
      dropped.current = list.slice(0, -1);
    } else {
      return;
    }
    setHidden(dropped.current.map((d) => d.kind));
  }, []);

  useLayoutEffect(() => {
    const text = textRef.current;
    if (!text) return;
    const ro = new ResizeObserver(check);
    ro.observe(text);
    return () => ro.disconnect();
  }, [check]);

  // After each change, look again: one step may not be enough.
  useLayoutEffect(check, [hidden, check]);

  return {
    textRef,
    spacerRef,
    sinceRef,
    notesRef,
    showSince: !hidden.includes("since"),
    showNotes: !hidden.includes("notes"),
  };
}

function TapCard({ tap, bubbles }: { tap: TapBoardTap; bubbles: boolean }) {
  const fit = useCardFit();
  const label = (
    <div className="keg-tapno">
      <b>{tap.position}</b>
      {tap.label && <span>{tap.label}</span>}
    </div>
  );

  if (!tap.beer) {
    return (
      <div className="keg-card" data-empty="true">
        <div className="keg-inner">
          {label}
          <div className="keg-empty">
            <span>Empty</span>
          </div>
        </div>
      </div>
    );
  }

  const beer: TapBeer = tap.beer;
  const abv = fmt(beer.abv, 1);
  const og = fmt(beer.originalGravity, 3);
  const fg = fmt(beer.finalGravity, 3);
  // The photo URL is by tap, so a new beer on the same tap needs a new URL.
  const photo = beer.hasPhoto
    ? `${getGetTapBoardPhotoUrl(tap.position)}?v=${encodeURIComponent(`${beer.name}|${beer.tappedAt ?? ""}`)}`
    : null;

  return (
    // The beer's colour, for themes that light the card with it.
    <div className="keg-card" style={{ "--beer": srmToHex(beer.srm) } as React.CSSProperties}>
      <div className="keg-inner">
        <div className="keg-glass">
          <Glass srm={beer.srm} seed={tap.position} bubbles={bubbles} />
          {photo && (
            <img
              className="keg-photo"
              src={photo}
              alt=""
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          )}
        </div>
        <div className="keg-text" ref={fit.textRef}>
          {label}
          <div className="keg-name">{beer.name}</div>
          {beer.style && <div className="keg-style">{beer.style}</div>}
          <div className="keg-stats">
            {abv && (
              <span className="keg-abv">
                {abv}%<small>ABV</small>
              </span>
            )}
            {beer.ibu != null && (
              <span className="keg-stat">
                <b>{Math.round(beer.ibu)}</b> IBU
              </span>
            )}
            {og && fg && (
              <span className="keg-stat">
                <b>{og}</b> → <b>{fg}</b>
              </span>
            )}
          </div>
          {beer.rating != null && <Stars score={beer.rating} />}
          {beer.tastingNotes && fit.showNotes && (
            <div className="keg-notes" ref={fit.notesRef}>
              {beer.tastingNotes}
            </div>
          )}
          <div className="keg-spacer" ref={fit.spacerRef} />
          {beer.tappedAt && fit.showSince && (
            <div className="keg-since" ref={fit.sinceRef}>
              On tap since {formatDate(beer.tappedAt)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const DAY = 24 * 60 * 60 * 1000;
const shortDate = (t: number) => new Date(t).toLocaleDateString([], { month: "short", day: "numeric" });

/** One brew in the "Brewing now" panel: where it is, its latest numbers, and its graph. */
function BrewCard({ brew }: { brew: TapBoardBrew }) {
  const day = Math.max(1, Math.floor((Date.now() - new Date(brew.stageSince).getTime()) / DAY) + 1);
  const data = brew.points.map((p) => ({ t: new Date(p.at).getTime(), temp: p.temp, gravity: p.gravity }));
  const lastTemp = [...brew.points].reverse().find((p) => p.temp != null)?.temp ?? null;
  const lastGravity = [...brew.points].reverse().find((p) => p.gravity != null)?.gravity ?? null;
  const hasTemp = lastTemp != null;
  const hasGravity = lastGravity != null;
  const range = brew.tempRange;

  return (
    <div className="keg-brew">
      <div className="keg-brew-head">
        <div className="min-w-0">
          <div className="keg-brew-name">{brew.name}</div>
          <div className="keg-brew-stage">
            {brew.status === "fermenting" ? "Fermenting" : "Conditioning"} · day {day}
            {brew.style ? ` · ${brew.style}` : ""}
          </div>
        </div>
        <div className="keg-brew-now">
          {hasTemp && (
            <span className="keg-brew-temp">
              {lastTemp.toFixed(1)}°{brew.unit}
            </span>
          )}
          {hasGravity && <span className="keg-brew-gravity">{lastGravity.toFixed(3)}</span>}
        </div>
      </div>
      <div className="keg-brew-chart">
        {data.length < 2 ? (
          <div className="keg-brew-empty">No readings yet</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
              <CartesianGrid stroke="var(--keg-grid)" strokeDasharray="3 4" vertical={false} yAxisId={hasTemp ? "temp" : "gravity"} />
              <XAxis
                dataKey="t"
                type="number"
                scale="time"
                domain={["dataMin", "dataMax"]}
                tickFormatter={shortDate}
                tickCount={4}
                tick={{ fontSize: 11, fill: "var(--keg-axis)" }}
                tickLine={false}
                axisLine={false}
                minTickGap={24}
              />
              {hasTemp && (
                <YAxis
                  yAxisId="temp"
                  domain={["auto", "auto"]}
                  tick={{ fontSize: 11, fill: "var(--keg-temp)" }}
                  tickFormatter={(v: number) => `${Math.round(v)}°`}
                  tickLine={false}
                  axisLine={false}
                  width={34}
                />
              )}
              {hasGravity && (
                <YAxis
                  yAxisId="gravity"
                  orientation="right"
                  domain={["auto", "auto"]}
                  tick={{ fontSize: 11, fill: "var(--keg-gravity)" }}
                  tickFormatter={(v: number) => v.toFixed(3)}
                  tickLine={false}
                  axisLine={false}
                  width={44}
                />
              )}
              {hasTemp && range && (range.min != null || range.max != null) && (
                <ReferenceArea
                  yAxisId="temp"
                  y1={range.min ?? undefined}
                  y2={range.max ?? undefined}
                  fill="var(--keg-temp)"
                  fillOpacity={0.12}
                  stroke="none"
                  ifOverflow="extendDomain"
                />
              )}
              {hasTemp && (
                <Line yAxisId="temp" dataKey="temp" stroke="var(--keg-temp)" strokeWidth={2.2} dot={false} connectNulls isAnimationActive={false} />
              )}
              {hasGravity && (
                <Line yAxisId="gravity" dataKey="gravity" stroke="var(--keg-gravity)" strokeWidth={2.2} dot={false} connectNulls isAnimationActive={false} />
              )}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

/** What's fermenting and conditioning, beside the taps (or below them, held upright). */
function BrewingPanel({ brews }: { brews: TapBoardBrew[] }) {
  return (
    <section className="keg-brewing" aria-label="Brewing now">
      <div className="keg-section-title">Brewing now</div>
      <div className="keg-brews" style={{ "--keg-brew-count": brews.length } as React.CSSProperties}>
        {brews.map((b) => (
          <BrewCard key={`${b.name}|${b.stageSince}`} brew={b} />
        ))}
      </div>
    </section>
  );
}

/**
 * Kegerator Mode: a full-screen tap list for a tablet by the kegerator.
 * Outside the app shell and open without signing in. If the server goes
 * quiet, the last board stays up with a small offline dot.
 */
export default function Kegerator() {
  const board = useGetTapBoard({
    query: {
      queryKey: getGetTapBoardQueryKey(),
      refetchInterval: REFRESH_MS,
      refetchIntervalInBackground: true,
      retry: 2,
    },
  });
  const clock = useClock();
  const idle = useIdle();
  const fullscreen = useFullscreen();
  useWakeLock(true);

  useEffect(() => {
    const prev = document.title;
    document.title = "On Tap · FermentOS";
    return () => {
      document.title = prev;
    };
  }, []);

  // A tablet can sit on this page for weeks: reload once a day to pick up
  // app updates, but only while the server is answering, or the reload
  // would swap the board for the browser's error page.
  const healthy = useRef(true);
  healthy.current = !board.isError;
  useEffect(() => {
    const t = setInterval(() => {
      if (healthy.current && navigator.onLine) window.location.reload();
    }, DAY_MS);
    return () => clearInterval(t);
  }, []);

  const taps = board.data?.taps ?? [];
  const brewing = board.data?.brewing ?? [];
  const title = board.data?.title?.trim() || "On Tap";
  const offline = board.isError;

  return (
    <div className="keg-board" data-idle={idle} data-theme={board.data?.theme ?? "plain"}>
      <header className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          {board.data?.title?.trim() && <div className="keg-subtitle">On Tap</div>}
          <h1 className="keg-title truncate">{title}</h1>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {offline && (
            <span
              className="w-3 h-3 rounded-full bg-amber-500 animate-pulse"
              title="Can't reach FermentOS. Showing the last tap list."
              aria-label="Offline"
            />
          )}
          <span className="keg-clock">{clock}</span>
        </div>
      </header>

      {board.isPending ? (
        <div />
      ) : (
        <div className="keg-main" data-brewing={brewing.length > 0}>
          <div className="keg-taps">
      {taps.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center gap-3" style={{ color: "#8c8173" }}>
          <p className="keg-title" style={{ fontSize: "clamp(1.25rem, 4vmin, 2.5rem)" }}>
            {offline && !board.data ? "Can't reach FermentOS" : "Nothing on tap yet"}
          </p>
          {!offline && <p style={{ fontSize: "clamp(0.875rem, 2.2vmin, 1.25rem)" }}>Set up your taps under On Tap in FermentOS.</p>}
        </div>
      ) : (
        <main className="keg-grid" style={boardGrid(taps.length)}>
          {taps.map((tap) => (
            <TapCard key={`${tap.position}|${tap.beer?.name ?? ""}|${tap.beer?.tastingNotes ?? ""}`} tap={tap} bubbles={board.data?.bubbles ?? true} />
          ))}
        </main>
      )}
          </div>
          {brewing.length > 0 && <BrewingPanel brews={brewing} />}
        </div>
      )}

      <div className="keg-controls" data-hidden={idle}>
        {fullscreen.supported && !fullscreen.active && (
          <button type="button" onClick={fullscreen.enter}>
            <Maximize className="w-4 h-4" />
            Full screen
          </button>
        )}
        <Link href="/taps" onClick={() => void document.exitFullscreen?.().catch(() => {})}>
          <ArrowLeft className="w-4 h-4" />
          Exit
        </Link>
      </div>
    </div>
  );
}
