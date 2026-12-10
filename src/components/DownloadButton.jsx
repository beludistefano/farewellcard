import { useState } from "react";
import { saveBlob } from "../lib/download";

/**
 * generate: async function that returns a PDF Blob.
 */
export default function DownloadButton({
  fileName,
  generate,
  label = "Download PDF",
  variant = "primary", // "primary" | "ghost" | "ghost-light"
}) {
  const [state, setState] = useState("idle"); // idle | busy | error

  const handleClick = async () => {
    if (state === "busy") return;
    setState("busy");
    try {
      const blob = await generate();
      saveBlob(blob, fileName);
      setState("idle");
    } catch (err) {
      console.error("PDF generation failed:", err);
      setState("error");
    }
  };

  return (
    <div className="download">
      <button type="button" className={`btn btn--${variant}`} onClick={handleClick} disabled={state === "busy"}>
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
        {state === "busy" ? "Creating PDF…" : label}
      </button>
      <p className="download__status" role="status" aria-live="polite">
        {state === "busy" && "Putting your pages together. This can take a few seconds."}
        {state === "error" && "Something went wrong creating the PDF. Please try again."}
      </p>
    </div>
  );
}
