import { useState } from "react";
import { Link } from "react-router-dom";
import GuestbookArt from "../components/GuestbookArt";
import ReviewDocArt from "../components/ReviewDocArt";
import { useFarewellData } from "../lib/data";
import { getChecklist } from "../lib/checklist";
import { config } from "../config";
import "../styles/home.css";

function TaskMeta({ number, done }) {
  return (
    <div className="task__meta">
      <span>Item {number}</span>
      <span className={`task__status ${done ? "task__status--done" : ""}`}>
        <span className="task__box" aria-hidden="true">
          {done ? "✓" : ""}
        </span>
        {done ? "Done" : "To do"}
      </span>
    </div>
  );
}

export default function Home() {
  const [done] = useState(getChecklist);
  const { data } = useFarewellData();
  const messageCount = data ? data.entries.filter((e) => e.type === "message").length : null;

  return (
    <main className="home">
      <header className="home__header">
        <p className="eyebrow">{config.honoreeName ? `Farewell, ${config.honoreeName}` : "Farewell"} · Offboarding</p>
        <h1 className="home__title">Before you officially log off…</h1>
        <p className="home__subtitle">
          …there are <strong>two final items</strong> on your offboarding checklist.
        </p>
      </header>

      <ol className="checklist">
        <li className="task">
          <TaskMeta number="01" done={done.guestbook} />
          <p className="task__kicker">Heartfelt notes from your people. Tissues recommended.</p>
          <Link to="/guestbook" className="book-link" aria-label="Read your messages: open the guestbook">
            <GuestbookArt count={messageCount} />
          </Link>
        </li>

        <li className="task">
          <TaskMeta number="02" done={done.review} />
          <p className="task__kicker">Peer-reviewed. Highly biased. Completely unofficial.</p>
          <Link to="/review" className="doc-link" aria-label="See my final performance review">
            <ReviewDocArt name={config.honoreeName} />
          </Link>
        </li>
      </ol>

      {done.guestbook && done.review && (
        <p className="home__alldone">
          ✔ All items complete. You may now log off. <em>(But please don't.)</em>
        </p>
      )}
    </main>
  );
}
