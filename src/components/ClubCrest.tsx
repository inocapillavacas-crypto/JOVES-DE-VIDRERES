import React, { useEffect, useState } from 'react';
import { sanitizeSafeUrl } from '../shared/cmsLogic';
import { OFFICIAL_CREST_URL } from '../shared/defaultContent';

interface ClubCrestProps {
  crestUrl?: string;
  size?: number;
  className?: string;
}

// Module-level cache so the official crest is processed once per session
let processedOfficialCrestPromise: Promise<string> | null = null;
let cachedOfficialCrestDataUrl: string | null = null;

/**
 * Loads the official uploaded crest (/assets/aistudio/20240516_192022360_iOS_85693017.jpg),
 * flood-fills ONLY the outer off-white margin connected to the image edges to alpha=0
 * (leaving every inner yellow, black, castle, lettering, and white archway pixel untouched),
 * and crops tightly to the shield bounding box so it renders crisply on black surfaces.
 */
function loadTransparentOfficialCrest(sourceUrl: string): Promise<string> {
  if (cachedOfficialCrestDataUrl) return Promise.resolve(cachedOfficialCrestDataUrl);
  if (processedOfficialCrestPromise) return processedOfficialCrestPromise;

  processedOfficialCrestPromise = new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve(sourceUrl);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) {
          resolve(sourceUrl);
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(sourceUrl);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        const data = imageData.data;

        // Detect uniform light margin color from top-left pixel
        const bgR = data[0];
        const bgG = data[1];
        const bgB = data[2];
        const isLightBg = bgR > 215 && bgG > 215 && bgB > 215;

        if (!isLightBg) {
          cachedOfficialCrestDataUrl = sourceUrl;
          resolve(sourceUrl);
          return;
        }

        // BFS flood-fill from outer border pixels only
        const visited = new Uint8Array(w * h);
        const queue = new Int32Array(w * h);
        let head = 0;
        let tail = 0;

        const isBgPixel = (idx: number) => {
          const off = idx * 4;
          const r = data[off];
          const g = data[off + 1];
          const b = data[off + 2];
          // Light neutral gray/white connected to outer background (excludes yellow & black shield border)
          return (
            Math.abs(r - bgR) < 42 &&
            Math.abs(g - bgG) < 42 &&
            Math.abs(b - bgB) < 42 &&
            r > 205 &&
            g > 205 &&
            b > 205
          );
        };

        const enqueue = (x: number, y: number) => {
          const idx = y * w + x;
          if (!visited[idx] && isBgPixel(idx)) {
            visited[idx] = 1;
            queue[tail++] = idx;
          }
        };

        for (let x = 0; x < w; x++) {
          enqueue(x, 0);
          enqueue(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          enqueue(0, y);
          enqueue(w - 1, y);
        }

        while (head < tail) {
          const idx = queue[head++];
          data[idx * 4 + 3] = 0;
          const x = idx % w;
          const y = (idx - x) / w;
          if (x > 0) enqueue(x - 1, y);
          if (x < w - 1) enqueue(x + 1, y);
          if (y > 0) enqueue(x, y - 1);
          if (y < h - 1) enqueue(x, y + 1);
        }

        // Soften 1px light halo directly touching transparent exterior
        let minX = w;
        let minY = h;
        let maxX = 0;
        let maxY = 0;

        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            const idx = y * w + x;
            if (data[idx * 4 + 3] > 0) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }

        if (maxX <= minX || maxY <= minY) {
          resolve(sourceUrl);
          return;
        }

        ctx.putImageData(imageData, 0, 0);

        const pad = Math.round(Math.max(maxX - minX, maxY - minY) * 0.03);
        const cropX = Math.max(0, minX - pad);
        const cropY = Math.max(0, minY - pad);
        const cropW = Math.min(w - cropX, maxX - minX + 1 + pad * 2);
        const cropH = Math.min(h - cropY, maxY - minY + 1 + pad * 2);

        const outCanvas = document.createElement('canvas');
        outCanvas.width = cropW;
        outCanvas.height = cropH;
        const outCtx = outCanvas.getContext('2d');
        if (!outCtx) {
          resolve(sourceUrl);
          return;
        }
        outCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

        const dataUrl = outCanvas.toDataURL('image/png');
        cachedOfficialCrestDataUrl = dataUrl;

        // Sync browser favicon with the crisp official crest
        const existingIcon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
        if (existingIcon) {
          existingIcon.href = dataUrl;
        } else {
          const link = document.createElement('link');
          link.rel = 'icon';
          link.type = 'image/png';
          link.href = dataUrl;
          document.head.appendChild(link);
        }

        resolve(dataUrl);
      } catch {
        resolve(sourceUrl);
      }
    };
    img.onerror = () => resolve(sourceUrl);
    img.src = sourceUrl;
  });

  return processedOfficialCrestPromise;
}

export const ClubCrest: React.FC<ClubCrestProps> = ({
  crestUrl,
  size = 40,
  className = '',
}) => {
  const effectiveUrl = sanitizeSafeUrl(crestUrl) || OFFICIAL_CREST_URL;
  const isOfficialDefault = effectiveUrl === OFFICIAL_CREST_URL;

  const [resolvedSrc, setResolvedSrc] = useState<string>(() =>
    isOfficialDefault && cachedOfficialCrestDataUrl ? cachedOfficialCrestDataUrl : effectiveUrl
  );
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
    if (isOfficialDefault) {
      let active = true;
      loadTransparentOfficialCrest(OFFICIAL_CREST_URL).then((url) => {
        if (active) setResolvedSrc(url);
      });
      return () => {
        active = false;
      };
    }
    setResolvedSrc(effectiveUrl);
  }, [effectiveUrl, isOfficialDefault]);

  if (resolvedSrc && !imgError) {
    return (
      <img
        src={resolvedSrc}
        alt="Escut oficial Joves de Vidreres CFS"
        width={size}
        height={size}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`object-contain shrink-0 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <img
      src={OFFICIAL_CREST_URL}
      alt="Escut oficial Joves de Vidreres CFS"
      width={size}
      height={size}
      className={`object-contain shrink-0 ${className}`}
      style={{ width: size, height: size }}
    />
  );
};
