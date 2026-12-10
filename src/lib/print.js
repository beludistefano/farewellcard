// Fonts used by the PDF-only layouts. They may not have been needed on screen yet,
// so we load them explicitly before opening the print dialog.
const PDF_FONTS = [
  '600 16px "Fraunces"',
  '700 16px "Fraunces"',
  '400 16px "Courier Prime"',
  '700 16px "Courier Prime"',
  '500 16px "Caveat"',
  '700 16px "Caveat"',
  '400 16px "Kalam"',
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function imagesReady() {
  return Promise.all(
    Array.from(document.images).map((img) => {
      // Lazy images below the fold would otherwise be missing from the PDF.
      if (img.loading === "lazy") img.loading = "eager";
      if (img.complete) return null;
      return new Promise((resolve) => {
        img.addEventListener("load", resolve, { once: true });
        img.addEventListener("error", resolve, { once: true });
      });
    }),
  );
}

function fontsReady() {
  if (!document.fonts) return Promise.resolve();
  return Promise.all(PDF_FONTS.map((font) => document.fonts.load(font).catch(() => null))).then(
    () => document.fonts.ready,
  );
}

/** Builds a safe file name, e.g. pdfFileName("Alex", "Guestbook") → "Alex - Guestbook". */
export function pdfFileName(...parts) {
  return parts
    .filter(Boolean)
    .join(" - ")
    .replace(/[\\/:*?"<>|]+/g, "")
    .trim();
}

/**
 * Opens the browser's print dialog for the current page.
 * Browsers use document.title as the suggested PDF file name,
 * so we swap it temporarily.
 */
export async function saveAsPdf(fileName) {
  await Promise.race([Promise.all([imagesReady(), fontsReady()]), wait(6000)]);

  if (fileName) {
    const originalTitle = document.title;
    const restore = () => {
      document.title = originalTitle;
      window.removeEventListener("afterprint", restore);
    };
    window.addEventListener("afterprint", restore);
    document.title = fileName;
  }

  window.print();
}
