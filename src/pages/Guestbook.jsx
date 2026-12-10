import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { TopBar, StatusMessage } from "../components/Layout";
import Doodle from "../components/Doodle";
import DownloadButton from "../components/DownloadButton";
import { assetUrl, useFarewellData } from "../lib/data";
import { getNoteLook } from "../lib/noteLook";
import { markDone } from "../lib/checklist";
import { pdfFileName } from "../lib/download";
import { config } from "../config";
import "../styles/guestbook.css";

const MESSAGES_PER_PAGE = 6;
const PAGE_COLORS = ["butter", "blush", "mint", "sky", "lilac", "peach"];
const PAGE_PATTERNS = ["lined", "dotted", "grid", "lined", "plain"];

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

function SignatureNote({ entry }) {
  const [imageFailed, setImageFailed] = useState(false);
  const look = useMemo(() => getNoteLook(entry), [entry]);
  const showImage = Boolean(entry.image) && !imageFailed;

  return (
    <article
      className="note"
      style={{
        "--note-font": look.hand.css,
        "--note-size": look.hand.size,
        "--note-ink": look.ink,
        "--note-rotate": `${look.rotate.toFixed(2)}deg`,
        "--photo-tilt": `${look.tilt.toFixed(2)}deg`,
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

  const fileName = pdfFileName(config.honoreeName, "Guestbook");

  // The PDF code (and its fonts) is only downloaded when the button is clicked.
  const generatePdf = useCallback(async () => {
    const { buildGuestbookPdf } = await import("../pdf/index.jsx");
    return buildGuestbookPdf({ entries: data.entries, name: config.honoreeName });
  }, [data]);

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

      <header className="guestbook__header">
        <p className="eyebrow">Signed with love</p>
        <h1>Read your messages</h1>
        {hasMessages && (
          <>
            <p className="guestbook__intro">{plural(signers, "colleague")} signed your book. Take your time.</p>
            <DownloadButton fileName={fileName} generate={generatePdf} variant="ghost-light" />
          </>
        )}
      </header>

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

          <footer ref={endRef} className="guestbook__end">
            <p className="guestbook__end-title">The end… for now. 💌</p>
            <p className="guestbook__end-text">This site won't be online forever. Download your guestbook to keep.</p>
            <DownloadButton fileName={fileName} generate={generatePdf} label="Download guestbook (PDF)" />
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
