/** A hand-drawn-looking signature scribble. */
export default function Scribble({ className }) {
  return (
    <svg className={className} viewBox="0 0 160 44" aria-hidden="true" fill="none">
      <path
        d="M4 34 C 14 8, 22 8, 20 30 S 34 40, 40 18 S 52 6, 54 26 S 66 38, 74 20 C 80 10, 86 30, 96 24 S 120 14, 150 22"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
