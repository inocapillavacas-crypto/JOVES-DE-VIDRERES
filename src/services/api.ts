import type { AuthStatus, MediaAsset, SiteContent } from '../shared/types';
import { resolveAllowedImageFormat } from '../shared/photoCropLogic';

// In-memory Bearer token fallback (server also sets HttpOnly SameSite=Lax cookie)
let adminToken: string | null = null;

export function setAdminToken(token: string | null): void {
  adminToken = token;
}

export function getAdminToken(): string | null {
  return adminToken;
}

function authHeaders(): HeadersInit {
  const headers: Record<string, string> = {};
  if (adminToken) {
    headers.Authorization = `Bearer ${adminToken}`;
  }
  return headers;
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Error ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}

export async function fetchPublishedContent(): Promise<SiteContent> {
  const res = await fetch('/api/content', { cache: 'no-store' });
  return parseJson<SiteContent>(res);
}

export async function fetchAuthStatus(): Promise<AuthStatus> {
  const res = await fetch('/api/admin/auth-status', {
    cache: 'no-store',
    credentials: 'same-origin',
  });
  return parseJson<AuthStatus>(res);
}

export async function verifyAdminSession(): Promise<boolean> {
  try {
    const res = await fetch('/api/admin/verify', {
      headers: authHeaders(),
      credentials: 'same-origin',
      cache: 'no-store',
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function claimAdminPassword(password: string): Promise<{ token: string; mode: string }> {
  const res = await fetch('/api/admin/claim', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ password }),
  });
  const data = await parseJson<{ token: string; mode: string }>(res);
  setAdminToken(data.token);
  return data;
}

export async function loginAdmin(password: string): Promise<{ token: string; mode: string }> {
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ password }),
  });
  const data = await parseJson<{ token: string; mode: string }>(res);
  setAdminToken(data.token);
  return data;
}

export async function logoutAdmin(): Promise<void> {
  try {
    await fetch('/api/admin/logout', {
      method: 'POST',
      headers: authHeaders(),
      credentials: 'same-origin',
    });
  } finally {
    setAdminToken(null);
  }
}

export async function changeAdminPassword(currentPassword: string, newPassword: string): Promise<void> {
  const res = await fetch('/api/admin/change-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    credentials: 'same-origin',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  await parseJson<{ ok: boolean }>(res);
}

export async function fetchAdminState(): Promise<{
  published: SiteContent;
  draft: SiteContent;
  hasUnpublishedChanges: boolean;
}> {
  const res = await fetch('/api/admin/state', {
    headers: authHeaders(),
    credentials: 'same-origin',
    cache: 'no-store',
  });
  return parseJson(res);
}

export async function saveAdminDraft(draft: SiteContent): Promise<{ draft: SiteContent }> {
  const res = await fetch('/api/admin/draft', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    credentials: 'same-origin',
    body: JSON.stringify(draft),
  });
  return parseJson(res);
}

export async function publishAdminContent(
  draft?: SiteContent
): Promise<{ published: SiteContent; draft: SiteContent }> {
  const res = await fetch('/api/admin/publish', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    credentials: 'same-origin',
    body: JSON.stringify(draft ?? {}),
  });
  return parseJson(res);
}

export async function discardAdminDraft(): Promise<{ published: SiteContent; draft: SiteContent }> {
  const res = await fetch('/api/admin/discard-draft', {
    method: 'POST',
    headers: authHeaders(),
    credentials: 'same-origin',
  });
  return parseJson(res);
}

export async function fetchMediaLibrary(): Promise<MediaAsset[]> {
  const res = await fetch('/api/admin/media', {
    headers: authHeaders(),
    credentials: 'same-origin',
    cache: 'no-store',
  });
  const data = await parseJson<{ items: MediaAsset[] }>(res);
  return data.items;
}

/**
 * High-quality, EXIF-aware client-side optimization for huge raw camera files
 * while strictly preserving JPG/JPEG format compatibility and zero distortion.
 */
async function optimizeImageFile(file: File): Promise<File> {
  const resolved = resolveAllowedImageFormat(file.type, file.name);
  if (!resolved) {
    throw new Error('Format no compatible. Selecciona una imatge JPG, JPEG, PNG o WEBP.');
  }

  // Keep already-compact files untouched for instant upload and original fidelity
  if (file.size < 1.5 * 1024 * 1024) {
    if (!file.type || file.type === 'application/octet-stream') {
      return new File([file], file.name, { type: resolved.mime });
    }
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const maxDim = 2400;
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const targetW = Math.round(bitmap.width * scale);
    const targetH = Math.round(bitmap.height * scale);

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      bitmap.close();
      return file;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    bitmap.close();

    // Preserve JPG as high-quality JPEG, PNG as PNG, WEBP as WEBP
    const outputMime =
      resolved.mime === 'image/png'
        ? 'image/png'
        : resolved.mime === 'image/webp'
        ? 'image/webp'
        : 'image/jpeg';
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, outputMime, outputMime === 'image/png' ? undefined : 0.92)
    );
    if (!blob || blob.size >= file.size) {
      return file;
    }
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'fotografia';
    return new File([blob], `${baseName}${resolved.ext}`, { type: outputMime });
  } catch {
    return file;
  }
}

export async function uploadMediaFiles(
  files: File[],
  category = 'general',
  options?: { skipOptimize?: boolean }
): Promise<MediaAsset[]> {
  const formData = new FormData();
  formData.append('category', category);
  for (const file of files) {
    const prepared = options?.skipOptimize ? file : await optimizeImageFile(file);
    formData.append('files', prepared);
  }
  const res = await fetch('/api/admin/media', {
    method: 'POST',
    headers: authHeaders(),
    credentials: 'same-origin',
    body: formData,
  });
  const data = await parseJson<{ items: MediaAsset[] }>(res);
  return data.items;
}

export async function updateMediaMetadata(
  id: string,
  payload: { altCa: string; altEs: string; category: string }
): Promise<void> {
  const res = await fetch(`/api/admin/media/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    credentials: 'same-origin',
    body: JSON.stringify(payload),
  });
  await parseJson<{ ok: boolean }>(res);
}

export async function deleteMediaAsset(id: string): Promise<void> {
  const res = await fetch(`/api/admin/media/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: authHeaders(),
    credentials: 'same-origin',
  });
  await parseJson<{ ok: boolean }>(res);
}
