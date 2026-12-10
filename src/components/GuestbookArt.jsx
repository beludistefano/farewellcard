export default function GuestbookArt({ count }) {
  return (
    <div className="book">
      <span className="book__ribbon" aria-hidden="true" />
      <div className="book__pages" aria-hidden="true" />
      <div className="book__inside" aria-hidden="true">
        <span>Miss you already!</span>
        <span>Don't be a stranger ♥</span>
        <span>— the team</span>
      </div>

      <div className="book__cover">
        <span className="book__spine" aria-hidden="true" />
        <div className="book__frame">
          <span className="book__label">Guestbook</span>
          <svg className="book__heart" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
            />
          </svg>
          <span className="book__title">Read your messages</span>
          <span className="book__count">
            {count == null ? "\u00a0" : `${count} ${count === 1 ? "note" : "notes"} inside`}
          </span>
        </div>
      </div>
    </div>
  );
}
