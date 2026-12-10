import { useState } from "react";
import { saveAsPdf } from "../lib/print";

export default function DownloadButton({
  fileName,
  label = "Save as PDF",
  variant = "primary", // "primary" | "ghost" | "ghost-light"
  hint = true,
}) {
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await saveAsPdf(fileName);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="download no-print">
      <button type="button" className={`btn btn--${variant}`} onClick={handleClick} disabled={busy}>
        <svg
          className="download__icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 3v12M7 10l5 5 5-5M4 20h16" />
        </svg>
        {busy ? "Preparing…" : label}
      </button>
      {hint && (
        <p className="download__hint">
          Opens your browser's print dialog. Choose <strong>Save as PDF</strong> as the destination (and untick "Headers
          and footers" for a cleaner file).
        </p>
      )}
    </div>
  );
}
