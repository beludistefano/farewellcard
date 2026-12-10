import { hashString, pick, seededRandom } from "./random";

export const HANDWRITING = [
  { name: "Caveat", css: '"Caveat", cursive', size: "1.75rem", pdfSize: 19 },
  { name: "Kalam", css: '"Kalam", cursive', size: "1.2rem", pdfSize: 13.5 },
  { name: "Patrick Hand", css: '"Patrick Hand", cursive', size: "1.4rem", pdfSize: 16 },
  { name: "Indie Flower", css: '"Indie Flower", cursive', size: "1.35rem", pdfSize: 14.5 },
  { name: "Gochi Hand", css: '"Gochi Hand", cursive', size: "1.4rem", pdfSize: 15.5 },
  { name: "Shadows Into Light Two", css: '"Shadows Into Light Two", cursive', size: "1.4rem", pdfSize: 15 },
];

const INKS = ["#1d3b8f", "#1e2430", "#7a1f5c", "#0f6b5c", "#b23a2e", "#5a2ea6"];
const DOODLES = ["heart", "star", "sparkle", "smile", null, null, null];

/** Deterministic "personality" for a note: same entry → same handwriting, ink, tilt. */
export function getNoteLook(entry) {
  const rand = seededRandom(hashString(`${entry.id}|${entry.owner}|${entry.value.slice(0, 24)}`));
  return {
    hand: pick(rand, HANDWRITING),
    ink: pick(rand, INKS),
    rotate: rand() * 4 - 2,
    tilt: rand() * 8 - 4,
    indent: Math.round(rand() * 20),
    doodle: pick(rand, DOODLES),
  };
}
