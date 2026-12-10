import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { TopBar, StatusMessage } from "../components/Layout";
import Doodle from "../components/Doodle";
import DownloadButton from "../components/DownloadButton";
import { assetUrl, useFarewellData } from "../lib/data";
import { hashString, pick, seededRandom } from "../lib/random";
import { markDone } from "../lib/checklist";
import { pdfFileName } from "../lib/print";
import { config } from "../config";
import "../styles/guestbook.css";

const MESSAGES_PER_PAGE = 6;
const PAGE_COLORS = ["butter", "blush", "mint", "sky", "lilac", "peach"];
const PAGE_PATTERNS = ["lined", "dotted", "grid", "lined", "plain"];

const HANDWRITING = [
  { family: '"Caveat", cursive', size: "1.75rem" },
  { family: '"Kalam", cursive', size: "1.2rem" },
  { family: '"Patrick Hand", cursive', size: "1.4rem" },
  { family: '"Indie Flower", cursive', size: "1.35rem" },
  { family: '"Gochi Hand", cursive', size: "1.4rem" },
  { family: '"Shadows Into Light Two", cursive', size: "1.4rem" },
];
const INKS = ["#1d3b8f", "#1e2430", "#7a1f5c", "#0f6b5c", "#b23a2e", "#5a2ea6"];
const DOODLES = ["heart", "star", "sparkle", "smile", null, null, null];

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

function SignatureNote({ entry }) {
  const [imageFailed, setImageFailed] = useState(false);

  // Deterministic "personality" per note so the layout doesn't jump around.
  const look = useMemo(() => {
    const rand = seededRandom(hashString(`${entry.id}|${entry.owner}|${entry.value.slice(0, 24)}`));
    const hand = pick(rand, HANDWRITING);
    return {
      hand,
      ink: pick(rand, INKS),
      rotate: (rand() * 4 - 2).toFixed(2),
      tilt: (rand() * 8 - 4).toFixed(2),
      indent: Math.round(rand() * 20),
      doodle: pick(rand, DOODLES),
    };
  }, [entry]);

  const showImage = Boolean(entry.image) && !imageFailed;

  return (
    <article
      className="note"
      style={{
        "--note-font": look.hand.family,
        "--note-size": look.hand.size,
        "--note-ink": look.ink,
        "--note-rotate": `${look.rotate}deg`,
        "--photo-tilt": `${look.tilt}deg`,
        "--note-indent": `${look.indent}px`,
      }}
    >
      {showImage && (
        <figure className="polaroid">
          <span className="polaroid__tape" aria-hidden="true" />
          <img
            src={assetUrl(entry.image)}
            alt={entry.imageAlt || `Photo shared by ${entry.owner}`}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        </figure>
      )}
      <p className="note__text">{entry.value}</p>
      <p className="note__sign">
        — {entry.owner}
        {look.doodle && <Doodle type={look.doodle} />}
      </p>
    </article>
  );
}

export default function Guestbook() {
  const { status, data, error } = useFarewellData();
  const endRef = useRef(null);

  const messages = useMemo(() => (data ? data.entries.filter((e) => e.type === "message") : []), [data]);
  const pages = useMemo(() => chunk(messages, MESSAGES_PER_PAGE), [messages]);
  const signers = new Set(messages.map((m) => m.owner.toLowerCase())).size;
  const hasMessages = status === "ready" && messages.length > 0;

  const name = config.honoreeName;
  const fileName = pdfFileName(name, "Guestbook");
  const savedOn = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Mark the checklist item complete once the reader reaches the end.
  useEffect(() => {
    const node = endRef.current;
    if (!node) return;
    if (!("IntersectionObserver" in window)) {
      markDone("guestbook");
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        markDone("guestbook");
        observer.disconnect();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [status, messages.length]);

  return (
    <div className="guestbook">
      <TopBar label="Item 01 · Guestbook" />

      {/* Screen header */}
      <header className="guestbook__header no-print">
        <p className="eyebrow">Signed with love</p>
        <h1>Read your messages</h1>
        {hasMessages && (
          <>
            <p className="guestbook__intro">{plural(signers, "colleague")} signed your book. Take your time.</p>
            <DownloadButton fileName={fileName} variant="ghost-light" hint={false} />
          </>
        )}
      </header>

      {/* PDF header */}
      {hasMessages && (
        <header className="print-header print-only">
          <p className="print-header__kicker">Signed with love</p>
          <h1 className="print-header__title">{name ? `${name}'s guestbook` : "Your guestbook"}</h1>
          <p className="print-header__meta">
            {plural(messages.length, "message")} from {plural(signers, "colleague")} · Saved {savedOn}
          </p>
        </header>
      )}

      {status === "loading" && <StatusMessage>Opening the guestbook…</StatusMessage>}
      {status === "error" && (
        <StatusMessage tone="error">We couldn't open the guestbook. ({error.message})</StatusMessage>
      )}
      {status === "ready" && messages.length === 0 && (
        <StatusMessage>No one has signed yet. Check back soon!</StatusMessage>
      )}

      {hasMessages && (
        <>
          <div className="guestbook__pages">
            {pages.map((page, pageIndex) => (
              <section
                key={pageIndex}
                className={[
                  "gb-page",
                  `gb-page--${PAGE_COLORS[pageIndex % PAGE_COLORS.length]}`,
                  `gb-page--${PAGE_PATTERNS[pageIndex % PAGE_PATTERNS.length]}`,
                ].join(" ")}
                aria-label={`Guestbook page ${pageIndex + 1} of ${pages.length}`}
              >
                <div className="gb-page__content">
                  {page.map((entry) => (
                    <SignatureNote key={entry.id} entry={entry} />
                  ))}
                </div>
                <p className="gb-page__number" aria-hidden="true">
                  — {pageIndex + 1} —
                </p>
              </section>
            ))}
          </div>

          <footer ref={endRef} className="guestbook__end no-print">
            <p className="guestbook__end-title">The end… for now. 💌</p>
            <p className="guestbook__end-text">
              This site won't be online forever. Save a copy of your guestbook to keep.
            </p>
            <DownloadButton fileName={fileName} label="Save guestbook as PDF" />
            <div className="guestbook__end-actions">
              <Link to="/review" className="btn btn--ghost-light">
                See my final performance review →
              </Link>
              <Link to="/" className="btn btn--ghost-light">
                Back to checklist
              </Link>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
