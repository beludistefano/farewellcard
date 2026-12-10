import { pdf } from "@react-pdf/renderer";
import { registerFonts } from "./fonts";
import { prepareImage } from "./images";
import GuestbookPdf from "./GuestbookPdf";
import ReviewPdf from "./ReviewPdf";
import { assetUrl } from "../lib/data";

const today = () => new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });

export async function buildGuestbookPdf({ entries, name }) {
  registerFonts();

  const messages = entries.filter((e) => e.type === "message");

  // Pre-load photos; any that can't be read are simply left out.
  const images = {};
  await Promise.all(
    messages
      .filter((m) => m.image)
      .map(async (m) => {
        images[m.id] = await prepareImage(assetUrl(m.image));
      }),
  );

  return pdf(<GuestbookPdf messages={messages} images={images} name={name} savedOn={today()} />).toBlob();
}

export async function buildReviewPdf({ entries, name }) {
  registerFonts();
  return pdf(<ReviewPdf entries={entries} name={name} savedOn={today()} />).toBlob();
}
