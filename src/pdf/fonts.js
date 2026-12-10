import { Font } from "@react-pdf/renderer";

import caveat500 from "@fontsource/caveat/files/caveat-latin-500-normal.woff?url";
import caveat700 from "@fontsource/caveat/files/caveat-latin-700-normal.woff?url";
import kalam400 from "@fontsource/kalam/files/kalam-latin-400-normal.woff?url";
import patrickHand400 from "@fontsource/patrick-hand/files/patrick-hand-latin-400-normal.woff?url";
import indieFlower400 from "@fontsource/indie-flower/files/indie-flower-latin-400-normal.woff?url";
import gochiHand400 from "@fontsource/gochi-hand/files/gochi-hand-latin-400-normal.woff?url";
import shadows400 from "@fontsource/shadows-into-light-two/files/shadows-into-light-two-latin-400-normal.woff?url";
import fraunces700 from "@fontsource/fraunces/files/fraunces-latin-700-normal.woff?url";
import inter400 from "@fontsource/inter/files/inter-latin-400-normal.woff?url";
import inter600 from "@fontsource/inter/files/inter-latin-600-normal.woff?url";
import inter700 from "@fontsource/inter/files/inter-latin-700-normal.woff?url";
import courier400 from "@fontsource/courier-prime/files/courier-prime-latin-400-normal.woff?url";
import courier700 from "@fontsource/courier-prime/files/courier-prime-latin-700-normal.woff?url";

const FAMILIES = {
  Caveat: [
    [caveat500, 500],
    [caveat700, 700],
  ],
  Kalam: [[kalam400, 400]],
  "Patrick Hand": [[patrickHand400, 400]],
  "Indie Flower": [[indieFlower400, 400]],
  "Gochi Hand": [[gochiHand400, 400]],
  "Shadows Into Light Two": [[shadows400, 400]],
  Fraunces: [[fraunces700, 700]],
  Inter: [
    [inter400, 400],
    [inter600, 600],
    [inter700, 700],
  ],
  "Courier Prime": [
    [courier400, 400],
    [courier700, 700],
  ],
};

let registered = false;

export function registerFonts() {
  if (registered) return;
  registered = true;

  const absolute = (src) => new URL(src, document.baseURI).href;

  Object.entries(FAMILIES).forEach(([family, files]) => {
    Font.register({
      family,
      fonts: files.map(([src, fontWeight]) => ({ src: absolute(src), fontWeight })),
    });
  });

  // Never break words with hyphens: messages should read exactly as written.
  Font.registerHyphenationCallback((word) => [word]);

  // Emoji in messages are drawn from Twemoji images.
  Font.registerEmojiSource({
    format: "png",
    url: "https://cdnjs.cloudflare.com/ajax/libs/twemoji/14.0.2/72x72/",
  });
}
