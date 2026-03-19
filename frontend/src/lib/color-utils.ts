export interface ExtractedColors {
  primary: string;
  secondary: string;
  accent: string;
}

const DEFAULT_COLORS: ExtractedColors = {
  primary: "330 85% 60%",   // Pink
  secondary: "280 80% 55%",  // Purple
  accent: "190 90% 50%"      // Cyan
};

export async function getDominantColor(imageUrl: string): Promise<ExtractedColors> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = imageUrl;

    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(DEFAULT_COLORS);

      canvas.width = 50;
      canvas.height = 50;
      ctx.drawImage(img, 0, 0, 50, 50);

      const imageData = ctx.getImageData(0, 0, 50, 50).data;
      let r = 0, g = 0, b = 0;

      for (let i = 0; i < imageData.length; i += 4) {
        r += imageData[i];
        g += imageData[i + 1];
        b += imageData[i + 2];
      }

      const count = imageData.length / 4;
      const [h, s, l] = rgbToHslValues(Math.floor(r / count), Math.floor(g / count), Math.floor(b / count));
      
      const primary = `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
      const secondary = `${Math.round((h + 0.1) % 1 * 360)} ${Math.round(Math.min(1, s * 1.1) * 100)}% ${Math.round(l * 0.9 * 100)}%`;
      const accent = `${Math.round((h + 0.2) % 1 * 360)} ${Math.round(Math.min(1, s * 1.3) * 100)}% ${Math.round(l * 1.1 * 100)}%`;

      resolve({ primary, secondary, accent });
    };

    img.onerror = () => resolve(DEFAULT_COLORS);
  });
}

function rgbToHslValues(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s, l = (max + min) / 2;

  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return [h, s, l];
}
