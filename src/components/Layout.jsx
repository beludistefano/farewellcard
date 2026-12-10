import { Link } from "react-router-dom";

export function TopBar({ label }) {
  return (
    <nav className="top-bar" aria-label="Page navigation">
      <Link to="/" className="top-bar__back">
        <span aria-hidden="true">←</span> Back to checklist
      </Link>
      {label && <span className="top-bar__label">{label}</span>}
    </nav>
  );
}

export function StatusMessage({ children, tone = "info" }) {
  return (
    <p className={`status status--${tone}`} role={tone === "error" ? "alert" : "status"}>
      {children}
    </p>
  );
}
