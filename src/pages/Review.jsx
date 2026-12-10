import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { TopBar, StatusMessage } from "../components/Layout";
import Avatar from "../components/Avatar";
import Scribble from "../components/Scribble";
import DownloadButton from "../components/DownloadButton";
import { useFarewellData } from "../lib/data";
import { buildQuestions, QUESTION_COPY } from "../lib/quiz";
import { getChecklist, markDone } from "../lib/checklist";
import { pdfFileName } from "../lib/download";
import { config } from "../config";
import "../styles/review.css";

const RIGHT_LINES = ["Correct!", "Nailed it.", "You know your people.", "Spot on!"];
const WRONG_LINES = ["Not quite.", "Plot twist!", "Close, but no.", "Nope!"];

function ProgressBar({ questions, answers, index, finished }) {
  const total = questions.length;
  const answered = answers.filter(Boolean).length;
  const gap = total > 30 ? 1 : total > 15 ? 2 : 4;

  return (
    <div className="progress">
      <div className="progress__meta">
        <span className="progress__step">{finished ? "Review complete" : `Item ${index + 1} of ${total}`}</span>
        <span>
          {answered} / {total} reviewed
        </span>
      </div>
      <div
        className="progress__track"
        style={{ gap }}
        role="progressbar"
        aria-label="Review progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answered}
      >
        {questions.map((q, i) => {
          const a = answers[i];
          const state = a ? (a.correct ? "correct" : "wrong") : !finished && i === index ? "current" : "pending";
          return <span key={`${q.id}-${i}`} className={`progress__seg progress__seg--${state}`} />;
        })}
      </div>
    </div>
  );
}

function QuestionCard({ question, answer, number, isLast, onGuess, onNext, cardRef, nextRef }) {
  const copy = QUESTION_COPY[question.type];
  const line = answer ? (answer.correct ? RIGHT_LINES : WRONG_LINES)[number % RIGHT_LINES.length] : null;

  return (
    <article ref={cardRef} tabIndex={-1} className={`q-card q-card--${question.type}`}>
      <header className="q-card__head">
        <span className="q-card__badge">
          <span className="q-card__badge-icon" aria-hidden="true">
            {copy.icon}
          </span>{" "}
          {copy.label}
        </span>
        <span className="q-card__no">No. {String(number).padStart(2, "0")}</span>
      </header>

      {question.type === "memory" ? (
        <>
          <h2 className="q-card__prompt">{copy.prompt}</h2>
          <blockquote className="q-card__memory">{question.value}</blockquote>
        </>
      ) : (
        <>
          <p className="q-card__value">{question.value}</p>
          <h2 className="q-card__prompt">{copy.prompt}</h2>
        </>
      )}

      <div className="options" role="group" aria-label="Choose who said it">
        {question.options.map((name) => {
          let state = "idle";
          if (answer) {
            if (name === question.owner) state = "correct";
            else if (name === answer.guess) state = "wrong";
            else state = "dim";
          }
          return (
            <button
              key={name}
              type="button"
              className={`option option--${state}`}
              onClick={() => onGuess(name)}
              disabled={Boolean(answer)}
            >
              <Avatar name={name} />
              <span className="option__name">{name}</span>
              {state === "correct" && (
                <span className="option__mark" aria-hidden="true">
                  ✓
                </span>
              )}
              {state === "wrong" && (
                <span className="option__mark" aria-hidden="true">
                  ✕
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="feedback-region" aria-live="polite">
        {answer && (
          <div className={`feedback feedback--${answer.correct ? "correct" : "wrong"}`}>
            <p className="feedback__title">{line}</p>
            <p className="feedback__body">
              {answer.correct ? (
                <>
                  It was <strong>{question.owner}</strong>.
                </>
              ) : (
                <>
                  You guessed {answer.guess}. It was actually <strong>{question.owner}</strong>.
                </>
              )}
            </p>
            <button ref={nextRef} type="button" className="btn btn--primary" onClick={onNext}>
              {isLast ? "See final results" : "Next item"} →
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

function scoreNote(pct) {
  if (pct === 100) return "Perfect score. Clearly you were paying attention in every meeting.";
  if (pct >= 70) return "You know your people. Your people know you. 💛";
  if (pct >= 40) return "Solid effort. We'll pretend we didn't see the misses.";
  return "Guessing is a valid strategy. We still like you a lot.";
}

function Results({ score, total, name, fileName, generatePdf, onRestart }) {
  const titleRef = useRef(null);
  const pct = Math.round((score / total) * 100);

  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <article className="results">
      <p className="results__form">Form PR-FINAL · Summary</p>
      <h1 ref={titleRef} tabIndex={-1} className="results__title">
        Review complete.
      </h1>

      <dl className="results__fields">
        <div>
          <dt>Employee</dt>
          <dd>{name || "You"}</dd>
        </div>
        <div>
          <dt>Overall rating</dt>
          <dd>
            <span className="results__highlight">Exceeds Expectations.</span>
          </dd>
        </div>
        <div>
          <dt>Eligible for rehire</dt>
          <dd>Absolutely.</dd>
        </div>
        <div>
          <dt>Team's approval of departure</dt>
          <dd>Pending indefinitely.</dd>
        </div>
        <div>
          <dt>Guess accuracy</dt>
          <dd>
            {score} / {total} ({pct}%)
          </dd>
        </div>
      </dl>

      <p className="results__note">Reviewer's note: {scoreNote(pct)}</p>

      <div className="results__signoff">
        <div className="results__sign">
          <Scribble />
          <span>Signed, the whole team</span>
        </div>
        <span className="results__stamp" aria-hidden="true">
          Certified Legend
        </span>
      </div>

      <div className="keepsake">
        <div>
          <p className="keepsake__title">Keep a copy</p>
          <p className="keepsake__text">
            This site won't be online forever. Download your full peer review: every award, skill and memory, with who
            said what.
          </p>
        </div>
        <DownloadButton fileName={fileName} generate={generatePdf} label="Download review (PDF)" />
      </div>

      <div className="results__actions">
        <Link to="/guestbook" className="btn btn--ghost">
          Read your messages
        </Link>
        <button type="button" className="btn btn--ghost" onClick={onRestart}>
          Retake review
        </button>
        <Link to="/" className="btn btn--ghost">
          Back to checklist
        </Link>
      </div>
    </article>
  );
}

export default function Review() {
  const { status, data, error } = useFarewellData();
  const [questions, setQuestions] = useState(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [finished, setFinished] = useState(false);
  const [completedBefore] = useState(() => Boolean(getChecklist().review));
  const cardRef = useRef(null);
  const nextRef = useRef(null);

  const fileName = pdfFileName(config.honoreeName, "Final Performance Review");

  // The PDF code (and its fonts) is only downloaded when the button is clicked.
  const generatePdf = useCallback(async () => {
    const { buildReviewPdf } = await import("../pdf/index.jsx");
    return buildReviewPdf({ entries: data.entries, name: config.honoreeName });
  }, [data]);

  const startReview = useCallback(() => {
    if (!data) return;
    setQuestions(buildQuestions(data.entries, data.employees));
    setIndex(0);
    setAnswers([]);
    setFinished(false);
  }, [data]);

  useEffect(() => {
    startReview();
  }, [startReview]);

  const total = questions?.length ?? 0;
  const question = questions?.[index];
  const answer = answers[index];
  const score = answers.filter((a) => a?.correct).length;

  // Accessibility: move focus to "Next" after answering, and to the new card after advancing.
  useEffect(() => {
    if (answer) nextRef.current?.focus({ preventScroll: true });
  }, [answer]);

  useEffect(() => {
    if (index > 0) cardRef.current?.focus({ preventScroll: true });
  }, [index]);

  const handleGuess = (name) => {
    if (!question || answer) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = { guess: name, correct: name === question.owner };
      return next;
    });
  };

  const handleNext = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (index + 1 >= total) {
      setFinished(true);
      markDone("review");
    } else {
      setIndex((i) => i + 1);
    }
  };

  const handleRestart = () => {
    startReview();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  let content;
  if (status === "loading" || (status === "ready" && !questions)) {
    content = <StatusMessage>Pulling your file from HR…</StatusMessage>;
  } else if (status === "error") {
    content = <StatusMessage tone="error">We couldn't load your review. ({error.message})</StatusMessage>;
  } else if (total === 0) {
    content = <StatusMessage>No awards, skills, or memories have been submitted yet.</StatusMessage>;
  } else {
    content = (
      <>
        {completedBefore && !finished && (
          <div className="review__shortcut">
            <p>You've finished this review before. Want the full document (answers included)?</p>
            <DownloadButton fileName={fileName} generate={generatePdf} variant="ghost-light" />
          </div>
        )}
        <ProgressBar questions={questions} answers={answers} index={index} finished={finished} />
        {finished ? (
          <Results
            score={score}
            total={total}
            name={config.honoreeName}
            fileName={fileName}
            generatePdf={generatePdf}
            onRestart={handleRestart}
          />
        ) : (
          <QuestionCard
            key={`${index}-${question.id}`}
            question={question}
            answer={answer}
            number={index + 1}
            isLast={index + 1 === total}
            onGuess={handleGuess}
            onNext={handleNext}
            cardRef={cardRef}
            nextRef={nextRef}
          />
        )}
      </>
    );
  }

  return (
    <div className="review-page">
      <TopBar label="Item 02 · Performance review" />
      <main className="review">{content}</main>
    </div>
  );
}
