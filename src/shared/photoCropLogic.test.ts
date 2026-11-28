import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aspectHintToPreset,
  clampNormalizedPan,
  computeCoverRenderSize,
  computeCropOutputGeometry,
  getRotatedDimensions,
  resolveAllowedImageFormat,
  validateImageMagicBytes,
} from './photoCropLogic';

test('resolveAllowedImageFormat() accepts JPG, JPEG, PNG, WEBP including mobile MIME quirks', () => {
  assert.deepEqual(resolveAllowedImageFormat('image/jpeg', 'IMG_1024.JPG'), {
    ext: '.jpg',
    mime: 'image/jpeg',
  });
  assert.deepEqual(resolveAllowedImageFormat('image/jpg', 'photo.jpg'), {
    ext: '.jpg',
    mime: 'image/jpeg',
  });
  assert.deepEqual(resolveAllowedImageFormat('image/pjpeg', 'camera.jpeg'), {
    ext: '.jpg',
    mime: 'image/jpeg',
  });
  assert.deepEqual(resolveAllowedImageFormat('application/octet-stream', 'MOBILE.JPG'), {
    ext: '.jpg',
    mime: 'image/jpeg',
  });
  assert.deepEqual(resolveAllowedImageFormat('image/png', 'crest.png'), {
    ext: '.png',
    mime: 'image/png',
  });
  assert.deepEqual(resolveAllowedImageFormat('image/webp', 'team.webp'), {
    ext: '.webp',
    mime: 'image/webp',
  });
  assert.equal(resolveAllowedImageFormat('image/svg+xml', 'xss.svg'), null);
  assert.equal(resolveAllowedImageFormat('application/javascript', 'evil.js'), null);
});

test('validateImageMagicBytes() verifies JPEG, PNG, and WEBP headers and rejects non-images', () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1]);
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
  const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
  const html = new Uint8Array([0x3c, 0x68, 0x74, 0x6d, 0x6c, 0x3e, 0x3c, 0x2f, 0x68, 0x74, 0x6d, 0x6c]);

  assert.equal(validateImageMagicBytes(jpeg), true);
  assert.equal(validateImageMagicBytes(png), true);
  assert.equal(validateImageMagicBytes(webp), true);
  assert.equal(validateImageMagicBytes(html), false);
});

test('computeCropOutputGeometry() preserves aspect ratio with zero distortion and stays inside bounds', () => {
  // 4000x3000 JPG cropped to 16:9 at 1.5x zoom panned to extremes
  const crop = computeCropOutputGeometry({
    imgW: 4000,
    imgH: 3000,
    targetAspect: 16 / 9,
    zoom: 1.5,
    panX: 1,
    panY: -1,
    maxOutputDim: 2200,
  });

  // Never exceeds source dimensions
  assert.ok(crop.sx >= 0 && crop.sy >= 0);
  assert.ok(crop.sx + crop.sw <= 4000.01);
  assert.ok(crop.sy + crop.sh <= 3000.01);

  // Output ratio matches 16:9 within 1px rounding tolerance
  const outRatio = crop.outW / crop.outH;
  assert.ok(Math.abs(outRatio - 16 / 9) < 0.01, `expected ~1.778, got ${outRatio}`);
  assert.ok(crop.outW <= 2200 && crop.outH <= 2200);
});

test('computeCoverRenderSize() and getRotatedDimensions() handle zoom, pan bounds, and 90deg turns', () => {
  assert.deepEqual(getRotatedDimensions(1600, 900, 90), { width: 900, height: 1600 });
  assert.deepEqual(getRotatedDimensions(1600, 900, 180), { width: 1600, height: 900 });
  assert.equal(clampNormalizedPan(5), 1);
  assert.equal(clampNormalizedPan(-3), -1);
  assert.equal(aspectHintToPreset('portrait'), 'portrait');

  const cover = computeCoverRenderSize(1600, 900, 400, 300, 2);
  assert.ok(cover.drawW >= 400 * 2 - 1);
  assert.ok(cover.drawH >= 300 * 2 - 1);
  assert.ok(cover.maxPanX > 0 && cover.maxPanY > 0);
});
