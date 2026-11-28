export type CropAspectPreset = 'wide' | 'landscape' | 'portrait' | 'square' | 'original';

export interface CropAspectOption {
  id: CropAspectPreset;
  label: string;
  ratio: number | null; // width / height, null = keep original image ratio
}

export const CROP_ASPECT_OPTIONS: CropAspectOption[] = [
  { id: 'wide', label: '16:9 (Portada)', ratio: 16 / 9 },
  { id: 'landscape', label: '4:3 (Horitzontal)', ratio: 4 / 3 },
  { id: 'portrait', label: '3:4 (Plantilla / Vertical)', ratio: 3 / 4 },
  { id: 'square', label: '1:1 (Quadrada)', ratio: 1 },
  { id: 'original', label: 'Original', ratio: null },
];

export function aspectHintToPreset(
  hint?: 'wide' | 'landscape' | 'portrait' | 'square' | 'logo'
): CropAspectPreset {
  if (hint === 'wide') return 'wide';
  if (hint === 'portrait') return 'portrait';
  if (hint === 'square') return 'square';
  if (hint === 'logo') return 'original';
  return 'landscape';
}

export function getPresetRatio(
  preset: CropAspectPreset,
  naturalWidth: number,
  naturalHeight: number
): number {
  const found = CROP_ASPECT_OPTIONS.find((o) => o.id === preset);
  if (found && found.ratio !== null) return found.ratio;
  if (naturalWidth > 0 && naturalHeight > 0) return naturalWidth / naturalHeight;
  return 4 / 3;
}

/**
 * Computes effective width and height after a 0/90/180/270 degree rotation.
 */
export function getRotatedDimensions(
  naturalWidth: number,
  naturalHeight: number,
  rotationDeg: number
): { width: number; height: number } {
  const norm = ((Math.round(rotationDeg) % 360) + 360) % 360;
  if (norm === 90 || norm === 270) {
    return { width: naturalHeight, height: naturalWidth };
  }
  return { width: naturalWidth, height: naturalHeight };
}

/**
 * Given a viewport frame (frameW x frameH) and a rotated image (imgW x imgH),
 * calculates the exact rendered image dimensions so it ALWAYS covers the frame
 * with zero distortion at the given zoom (>= 1).
 */
export function computeCoverRenderSize(
  imgW: number,
  imgH: number,
  frameW: number,
  frameH: number,
  zoom: number
): { drawW: number; drawH: number; maxPanX: number; maxPanY: number } {
  const safeZoom = Math.min(3, Math.max(1, Number.isFinite(zoom) ? zoom : 1));
  if (imgW <= 0 || imgH <= 0 || frameW <= 0 || frameH <= 0) {
    return { drawW: frameW, drawH: frameH, maxPanX: 0, maxPanY: 0 };
  }
  const coverScale = Math.max(frameW / imgW, frameH / imgH);
  const drawW = imgW * coverScale * safeZoom;
  const drawH = imgH * coverScale * safeZoom;
  const maxPanX = Math.max(0, (drawW - frameW) / 2);
  const maxPanY = Math.max(0, (drawH - frameH) / 2);
  return { drawW, drawH, maxPanX, maxPanY };
}

/**
 * Clamps normalized pan offsets [-1, 1] so the image never pulls away from frame edges.
 */
export function clampNormalizedPan(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(-1, value));
}

/**
 * Computes the exact source rectangle (in rotated image pixel coordinates)
 * and output canvas dimensions (capped at maxOutputDim without stretching).
 */
export function computeCropOutputGeometry(params: {
  imgW: number;
  imgH: number;
  targetAspect: number;
  zoom: number;
  panX: number; // -1 (left) to +1 (right)
  panY: number; // -1 (top) to +1 (bottom)
  maxOutputDim?: number;
}): {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  outW: number;
  outH: number;
} {
  const { imgW, imgH, targetAspect, zoom, panX, panY, maxOutputDim = 2200 } = params;
  const safeZoom = Math.min(3, Math.max(1, Number.isFinite(zoom) ? zoom : 1));
  const safeAspect = targetAspect > 0 ? targetAspect : imgW / Math.max(1, imgH);
  const imgAspect = imgW / Math.max(1, imgH);

  // Largest rectangle inside (imgW x imgH) matching targetAspect at zoom=1
  let baseCropW: number;
  let baseCropH: number;
  if (imgAspect >= safeAspect) {
    baseCropH = imgH;
    baseCropW = imgH * safeAspect;
  } else {
    baseCropW = imgW;
    baseCropH = imgW / safeAspect;
  }

  const sw = Math.min(imgW, baseCropW / safeZoom);
  const sh = Math.min(imgH, baseCropH / safeZoom);

  const slackX = Math.max(0, imgW - sw);
  const slackY = Math.max(0, imgH - sh);

  // panX = +1 means user dragged image right, so crop window moves left toward 0
  const normPanX = clampNormalizedPan(panX);
  const normPanY = clampNormalizedPan(panY);

  const sx = Math.max(0, Math.min(slackX, (slackX / 2) * (1 - normPanX)));
  const sy = Math.max(0, Math.min(slackY, (slackY / 2) * (1 - normPanY)));

  // Output resolution preserves exact crop aspect ratio without upscaling small photos
  const scale = Math.min(1, maxOutputDim / Math.max(sw, sh));
  const outW = Math.max(1, Math.round(sw * scale));
  const outH = Math.max(1, Math.round(sh * scale));

  return { sx, sy, sw, sh, outW, outH };
}

/**
 * Resolves allowed image MIME type & normalized file extension, including
 * mobile/legacy JPG variants (image/jpg, image/pjpeg, uppercase .JPG, or empty MIME).
 */
export function resolveAllowedImageFormat(
  mimetype: string,
  originalName: string
): { ext: string; mime: string } | null {
  const normMime = (mimetype || '').toLowerCase().trim();
  const extMatch = (originalName || '').toLowerCase().match(/\.([a-z0-9]+)$/);
  const rawExt = extMatch ? `.${extMatch[1]}` : '';

  if (normMime === 'image/jpeg' || normMime === 'image/jpg' || normMime === 'image/pjpeg') {
    return { ext: '.jpg', mime: 'image/jpeg' };
  }
  if (normMime === 'image/png') {
    return { ext: '.png', mime: 'image/png' };
  }
  if (normMime === 'image/webp') {
    return { ext: '.webp', mime: 'image/webp' };
  }
  if (normMime === 'image/avif') {
    return { ext: '.avif', mime: 'image/avif' };
  }

  // Fallback for mobile pickers sending generic MIME with valid image extension
  if (!normMime || normMime === 'application/octet-stream') {
    if (rawExt === '.jpg' || rawExt === '.jpeg') {
      return { ext: '.jpg', mime: 'image/jpeg' };
    }
    if (rawExt === '.png') {
      return { ext: '.png', mime: 'image/png' };
    }
    if (rawExt === '.webp') {
      return { ext: '.webp', mime: 'image/webp' };
    }
    if (rawExt === '.avif') {
      return { ext: '.avif', mime: 'image/avif' };
    }
  }

  return null;
}

/**
 * Validates binary magic bytes for JPEG, PNG, WEBP, or AVIF images.
 */
export function validateImageMagicBytes(bytes: Uint8Array): boolean {
  if (!bytes || bytes.length < 12) return false;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return true;
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return true;
  }

  // WEBP: "RIFF" .... "WEBP"
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return true;
  }

  // AVIF / ISO BMFF: .... "ftyp"
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    return true;
  }

  return false;
}
