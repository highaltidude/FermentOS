import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Maximize } from "lucide-react";
import {
  useGetTapBoard,
  getGetTapBoardQueryKey,
  getGetTapBoardPhotoUrl,
  type TapBoardTap,
  type TapBeer,
} from "@workspace/api-client-react";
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

/** A pint glass filled with the beer's colour, with a head of foam. */
function Glass({ srm }: { srm: number | null }) {
  const color = srmToHex(srm);
  const id = `keg-beer-${color.slice(1)}`;
  return (
    <svg viewBox="0 0 100 150" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.85" />
          <stop offset="0.45" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="0.7" />
        </linearGradient>
      </defs>
      {/* beer */}
      <path d="M14 34 L86 34 L78 142 Q77 146 73 146 L27 146 Q23 146 22 142 Z" fill={`url(#${id})`} />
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

function TapCard({ tap }: { tap: TapBoardTap }) {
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
    <div className="keg-card">
      <div className="keg-inner">
        <div className="keg-glass">
          <Glass srm={beer.srm} />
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
        <div className="keg-text">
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
          {beer.tastingNotes && <div className="keg-notes">{beer.tastingNotes}</div>}
          {beer.tappedAt && <div className="keg-since">On tap since {formatDate(beer.tappedAt)}</div>}
        </div>
      </div>
    </div>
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
  const title = board.data?.title?.trim() || "On Tap";
  const offline = board.isError;

  return (
    <div className="keg-board" data-idle={idle}>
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
      ) : taps.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center gap-3" style={{ color: "#8c8173" }}>
          <p className="keg-title" style={{ fontSize: "clamp(1.25rem, 4vmin, 2.5rem)" }}>
            {offline && !board.data ? "Can't reach FermentOS" : "Nothing on tap yet"}
          </p>
          {!offline && <p style={{ fontSize: "clamp(0.875rem, 2.2vmin, 1.25rem)" }}>Set up your taps under On Tap in FermentOS.</p>}
        </div>
      ) : (
        <main className="keg-grid" style={boardGrid(taps.length)}>
          {taps.map((tap) => (
            <TapCard key={tap.position} tap={tap} />
          ))}
        </main>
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
