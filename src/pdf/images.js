/**
 * Loads an image in the browser and returns a cropped JPEG data URL.
 * This lets the PDF include any format the browser can show (webp, gif, png…),
 * keeps the file size down, and returns null instead of failing if an image can't be read.
 */
export function prepareImage(url, { width = 720, ratio = 4 / 3 } = {}) {
  return new Promise((resolve) => {
    if (!url) {
      resolve(null);
      return;
    }

    const img = new Image();
    const timer = setTimeout(() => resolve(null), 12000);
    const finish = (value) => {
      clearTimeout(timer);
      resolve(value);
    };

    img.crossOrigin = "anonymous";
    img.onerror = () => finish(null);
    img.onload = () => {
      try {
        if (!img.naturalWidth || !img.naturalHeight) {
          finish(null);
          return;
        }
        const height = Math.round(width / ratio);
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);

        // "object-fit: cover"
        const scale = Math.max(width / img.naturalWidth, height / img.naturalHeight);
        const w = img.naturalWidth * scale;
        const h = img.naturalHeight * scale;
        ctx.drawImage(img, (width - w) / 2, (height - h) / 2, w, h);

        finish(canvas.toDataURL("image/jpeg", 0.86));
      } catch {
        finish(null); // e.g. remote image without CORS headers
      }
    };
    img.src = url;
  });
}
