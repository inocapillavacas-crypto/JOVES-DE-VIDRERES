import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { openResilientDatabase, salvageFromBackup } from './src/server/sqliteManager.ts';
import { createDefaultSiteContent } from './src/shared/defaultContent.ts';
import { sanitizeSiteContent } from './src/shared/cmsLogic.ts';
import { resolveAllowedImageFormat, validateImageMagicBytes } from './src/shared/photoCropLogic.ts';
import type { MediaAsset, SiteContent } from './src/shared/types.ts';

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();

function resolveWritableDataDir(): string {
  const preferred = process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : path.resolve(ROOT_DIR, 'data');
  try {
    fs.mkdirSync(path.resolve(preferred, 'uploads'), { recursive: true });
    fs.accessSync(preferred, fs.constants.W_OK);
    const preferredDb = path.resolve(preferred, 'club.sqlite');
    if (fs.existsSync(preferredDb)) {
      fs.accessSync(preferredDb, fs.constants.W_OK);
    }
    return preferred;
  } catch {
    const fallback = path.resolve('/tmp', 'joves-vidreres-data');
    fs.mkdirSync(path.resolve(fallback, 'uploads'), { recursive: true });
    const seedDb = path.resolve(preferred, 'club.sqlite');
    const targetDb = path.resolve(fallback, 'club.sqlite');
    if (fs.existsSync(seedDb) && !fs.existsSync(targetDb)) {
      try {
        fs.copyFileSync(seedDb, targetDb);
      } catch {
        // Fresh database will be seeded from defaultContent
      }
    }
    console.warn(`[Storage] Using writable fallback directory: ${fallback}`);
    return fallback;
  }
}

const DATA_DIR = resolveWritableDataDir();
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_PATH = path.resolve(DATA_DIR, 'club.sqlite');

// Initialize persistent SQLite database with automatic WAL/corruption recovery
const { db, quarantinedPath } = openResilientDatabase(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS site_state (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS media_library (
    id TEXT PRIMARY KEY,
    filename TEXT NOT NULL,
    original_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    url TEXT NOT NULL,
    alt_ca TEXT NOT NULL DEFAULT '',
    alt_es TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'general',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_config (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS admin_sessions (
    token_hash TEXT PRIMARY KEY,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );
`);

if (quarantinedPath) {
  const salvaged = salvageFromBackup(quarantinedPath, db);
  console.warn('[SQLite] Salvaged rows from backup:', salvaged);
}

// Seed published & draft content on first boot if empty
function ensureInitialContent(): void {
  const existingPublished = db.prepare('SELECT value FROM site_state WHERE key = ?').get('published') as
    | { value: string }
    | undefined;
  if (!existingPublished) {
    const initial = createDefaultSiteContent();
    const serialized = JSON.stringify(initial);
    const now = new Date().toISOString();
    const insert = db.prepare(
      'INSERT OR REPLACE INTO site_state (key, value, updated_at) VALUES (?, ?, ?)'
    );
    insert.run('published', serialized, now);
    insert.run('draft', serialized, now);
  }
}
ensureInitialContent();

function getSiteDoc(key: 'published' | 'draft'): SiteContent {
  const row = db.prepare('SELECT value FROM site_state WHERE key = ?').get(key) as
    | { value: string }
    | undefined;
  if (!row) {
    return createDefaultSiteContent();
  }
  try {
    return sanitizeSiteContent(JSON.parse(row.value));
  } catch {
    return createDefaultSiteContent();
  }
}

function saveSiteDoc(key: 'published' | 'draft', content: SiteContent): SiteContent {
  const clean = sanitizeSiteContent(content);
  const now = new Date().toISOString();
  clean.updatedAt = now;
  db.prepare('INSERT OR REPLACE INTO site_state (key, value, updated_at) VALUES (?, ?, ?)').run(
    key,
    JSON.stringify(clean),
    now
  );
  return clean;
}

// --- Password & Session Security Helpers ---
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function verifyPlaintextConstantTime(input: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(input).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function getStoredAdminHash(): string | null {
  const row = db.prepare('SELECT value FROM admin_config WHERE key = ?').get('password_hash') as
    | { value: string }
    | undefined;
  return row ? row.value : null;
}

function getAuthStatus(): { configured: boolean; mode: 'env' | 'db' | 'claim' } {
  if (getEnvAdminPassword().length > 0) {
    return { configured: true, mode: 'env' };
  }
  if (getStoredAdminHash()) {
    return { configured: true, mode: 'db' };
  }
  return { configured: false, mode: 'claim' };
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function createSessionToken(): string {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const now = Date.now();
  const expiresAt = now + 24 * 60 * 60 * 1000; // 24 hours
  db.prepare('DELETE FROM admin_sessions WHERE expires_at < ?').run(now);
  db.prepare('INSERT INTO admin_sessions (token_hash, created_at, expires_at) VALUES (?, ?, ?)').run(
    tokenHash,
    now,
    expiresAt
  );
  return rawToken;
}

const SESSION_COOKIE_NAME = 'jv_admin_session';

function parseCookieHeader(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) result[key] = decodeURIComponent(val);
  }
  return result;
}

function setSessionCookie(res: Response, token: string): void {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${24 * 60 * 60}${secure}`
  );
}

function clearSessionCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
}

function extractSessionToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token.length > 0) return token;
  }
  const cookies = parseCookieHeader(req.headers.cookie);
  const cookieToken = cookies[SESSION_COOKIE_NAME];
  return cookieToken && cookieToken.length > 0 ? cookieToken : null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractSessionToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const tokenHash = hashToken(token);
  const now = Date.now();
  const session = db
    .prepare('SELECT token_hash, expires_at FROM admin_sessions WHERE token_hash = ?')
    .get(tokenHash) as { token_hash: string; expires_at: number } | undefined;

  if (!session || session.expires_at < now) {
    if (session) {
      db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(tokenHash);
    }
    res.status(401).json({ error: 'Invalid or expired session' });
    return;
  }
  next();
}

// --- Multer Upload Configuration (JPG/JPEG/PNG/WEBP + 25MB + UUID Filenames) ---
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, UPLOADS_DIR);
    },
    filename: (_req, file, cb) => {
      const resolved = resolveAllowedImageFormat(file.mimetype, file.originalname);
      const ext = resolved ? resolved.ext : '.jpg';
      cb(null, `${crypto.randomUUID()}${ext}`);
    },
  }),
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB per image (supports high-res mobile/DSLR JPGs)
    files: 12,
  },
  fileFilter: (_req, file, cb) => {
    const resolved = resolveAllowedImageFormat(file.mimetype, file.originalname);
    if (resolved) {
      cb(null, true);
    } else {
      cb(new Error('Format no compatible. Utilitza JPG, JPEG, PNG o WEBP.'));
    }
  },
});

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    next();
  });
  app.use(express.json({ limit: '8mb' }));

  // Serve uploaded club photographs with strict path confinement
  app.get('/uploads/:filename', (req, res) => {
    const filename = req.params.filename;
    if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
      res.status(400).json({ error: 'Invalid filename' });
      return;
    }
    const resolvedPath = path.resolve(UPLOADS_DIR, filename);
    if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    if (!fs.existsSync(resolvedPath)) {
      res.status(404).json({ error: 'File not found' });
      return;
    }
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolvedPath);
  });

  // --- Public API ---
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/content', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const published = getSiteDoc('published');
    res.json(published);
  });

  // --- Admin Auth API ---
  app.get('/api/admin/auth-status', (_req, res) => {
    res.json(getAuthStatus());
  });

  app.post('/api/admin/claim', (req, res) => {
    const status = getAuthStatus();
    if (status.configured) {
      res.status(409).json({ error: 'Administrator password is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'La contrasenya ha de tenir entre 8 i 128 caràcters.' });
      return;
    }
    const hash = hashPassword(password);
    // Atomic insert — will fail cleanly if raced
    const result = db
      .prepare('INSERT OR IGNORE INTO admin_config (key, value) VALUES (?, ?)')
      .run('password_hash', hash);
    if (result.changes === 0) {
      res.status(409).json({ error: 'Administrator password is already configured.' });
      return;
    }
    const token = createSessionToken();
    setSessionCookie(res, token);
    res.status(201).json({ token, mode: 'db' });
  });

  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'Introdueix la contrasenya.' });
      return;
    }
    const envPass = getEnvAdminPassword();
    if (envPass.length > 0) {
      if (!verifyPlaintextConstantTime(password, envPass)) {
        res.status(401).json({ error: 'Contrasenya incorrecta.' });
        return;
      }
      const token = createSessionToken();
      setSessionCookie(res, token);
      res.json({ token, mode: 'env' });
      return;
    }

    const storedHash = getStoredAdminHash();
    if (!storedHash) {
      res.status(409).json({ error: 'Admin password not yet claimed.' });
      return;
    }
    if (!verifyScryptHash(password, storedHash)) {
      res.status(401).json({ error: 'Contrasenya incorrecta.' });
      return;
    }
    const token = createSessionToken();
    setSessionCookie(res, token);
    res.json({ token, mode: 'db' });
  });

  app.post('/api/admin/logout', requireAdmin, (req, res) => {
    const token = extractSessionToken(req);
    if (token) {
      db.prepare('DELETE FROM admin_sessions WHERE token_hash = ?').run(hashToken(token));
    }
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  app.get('/api/admin/verify', requireAdmin, (_req, res) => {
    res.json({ authenticated: true, ...getAuthStatus() });
  });

  app.post('/api/admin/change-password', requireAdmin, (req, res) => {
    if (getEnvAdminPassword().length > 0) {
      res.status(400).json({
        error: 'La contrasenya està gestionada per variable d’entorn ADMIN_PASSWORD al servidor.',
      });
      return;
    }
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'La nova contrasenya ha de tenir entre 8 i 128 caràcters.' });
      return;
    }
    const storedHash = getStoredAdminHash();
    if (!storedHash || !verifyScryptHash(currentPassword, storedHash)) {
      res.status(401).json({ error: 'La contrasenya actual no és correcta.' });
      return;
    }
    db.prepare('INSERT OR REPLACE INTO admin_config (key, value) VALUES (?, ?)').run(
      'password_hash',
      hashPassword(newPassword)
    );
    res.json({ ok: true });
  });

  // --- Protected CMS Draft / Publish API ---
  app.get('/api/admin/state', requireAdmin, (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const published = getSiteDoc('published');
    const draft = getSiteDoc('draft');
    const pubCompare = { ...published, updatedAt: '' };
    const draftCompare = { ...draft, updatedAt: '' };
    const hasUnpublishedChanges = JSON.stringify(pubCompare) !== JSON.stringify(draftCompare);
    res.json({ published, draft, hasUnpublishedChanges });
  });

  app.put('/api/admin/draft', requireAdmin, (req, res) => {
    if (!req.body || typeof req.body !== 'object') {
      res.status(400).json({ error: 'Invalid content payload' });
      return;
    }
    const savedDraft = saveSiteDoc('draft', req.body as SiteContent);
    res.json({ draft: savedDraft });
  });

  app.post('/api/admin/publish', requireAdmin, (req, res) => {
    const source =
      req.body && typeof req.body === 'object' && Object.keys(req.body).length > 0
        ? (req.body as SiteContent)
        : getSiteDoc('draft');
    const nextVersion = (getSiteDoc('published').version || 1) + 1;
    const toPublish: SiteContent = { ...source, version: nextVersion };
    const published = saveSiteDoc('published', toPublish);
    const draft = saveSiteDoc('draft', published);
    res.json({ published, draft });
  });

  app.post('/api/admin/discard-draft', requireAdmin, (_req, res) => {
    const published = getSiteDoc('published');
    const draft = saveSiteDoc('draft', published);
    res.json({ published, draft });
  });

  // --- Protected Media Library API ---
  app.get('/api/admin/media', requireAdmin, (_req, res) => {
    const rows = db
      .prepare(
        `SELECT id, filename, original_name, mime_type, size_bytes, url, alt_ca, alt_es, category, created_at
         FROM media_library ORDER BY created_at DESC`
      )
      .all() as Array<{
      id: string;
      filename: string;
      original_name: string;
      mime_type: string;
      size_bytes: number;
      url: string;
      alt_ca: string;
      alt_es: string;
      category: string;
      created_at: string;
    }>;

    const assets: MediaAsset[] = rows.map((r) => ({
      id: r.id,
      filename: r.filename,
      originalName: r.original_name,
      mimeType: r.mime_type,
      sizeBytes: r.size_bytes,
      url: r.url,
      altCa: r.alt_ca,
      altEs: r.alt_es,
      category: r.category,
      createdAt: r.created_at,
    }));
    res.json({ items: assets });
  });

  app.post('/api/admin/media', requireAdmin, (req, res) => {
    upload.array('files', 12)(req, res, (err: unknown) => {
      if (err) {
        const message = err instanceof Error ? err.message : 'Upload failed';
        res.status(400).json({ error: message });
        return;
      }
      const files = (req.files as Express.Multer.File[]) || [];
      if (files.length === 0) {
        res.status(400).json({ error: 'No files uploaded' });
        return;
      }
      const category =
        typeof req.body?.category === 'string' && req.body.category.trim().length > 0
          ? req.body.category.trim().slice(0, 40)
          : 'general';

      const insert = db.prepare(
        `INSERT INTO media_library (id, filename, original_name, mime_type, size_bytes, url, alt_ca, alt_es, category, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );

      const created: MediaAsset[] = [];
      const now = new Date().toISOString();
      for (const file of files) {
        // Verify genuine image magic bytes on disk to block spoofed files
        let validHeader = false;
        try {
          const fd = fs.openSync(file.path, 'r');
          const headerBuf = Buffer.alloc(16);
          fs.readSync(fd, headerBuf, 0, 16, 0);
          fs.closeSync(fd);
          validHeader = validateImageMagicBytes(new Uint8Array(headerBuf));
        } catch {
          validHeader = false;
        }
        if (!validHeader) {
          try {
            fs.unlinkSync(file.path);
          } catch {
            // Ignore cleanup errors
          }
          res.status(400).json({
            error: `L’arxiu "${path.basename(file.originalname)}" no és una imatge JPG, PNG o WEBP vàlida.`,
          });
          return;
        }

        const resolvedFormat = resolveAllowedImageFormat(file.mimetype, file.originalname);
        const normalizedMime = resolvedFormat ? resolvedFormat.mime : 'image/jpeg';
        const id = crypto.randomUUID();
        const url = `/uploads/${file.filename}`;
        const cleanName = path.basename(file.originalname).slice(0, 120);
        const defaultAlt = cleanName.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
        insert.run(
          id,
          file.filename,
          cleanName,
          normalizedMime,
          file.size,
          url,
          defaultAlt,
          defaultAlt,
          category,
          now
        );
        created.push({
          id,
          filename: file.filename,
          originalName: cleanName,
          mimeType: normalizedMime,
          sizeBytes: file.size,
          url,
          altCa: defaultAlt,
          altEs: defaultAlt,
          category,
          createdAt: now,
        });
      }
      res.status(201).json({ items: created });
    });
  });

  app.patch('/api/admin/media/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const altCa = typeof req.body?.altCa === 'string' ? req.body.altCa.slice(0, 200) : '';
    const altEs = typeof req.body?.altEs === 'string' ? req.body.altEs.slice(0, 200) : '';
    const category = typeof req.body?.category === 'string' ? req.body.category.slice(0, 40) : 'general';
    const result = db
      .prepare('UPDATE media_library SET alt_ca = ?, alt_es = ?, category = ? WHERE id = ?')
      .run(altCa, altEs, category, id);
    if (result.changes === 0) {
      res.status(404).json({ error: 'Media item not found' });
      return;
    }
    res.json({ ok: true });
  });

  app.delete('/api/admin/media/:id', requireAdmin, (req, res) => {
    const id = req.params.id;
    const row = db
      .prepare('SELECT filename FROM media_library WHERE id = ?')
      .get(id) as { filename: string } | undefined;
    if (!row) {
      res.status(404).json({ error: 'Media item not found' });
      return;
    }
    db.prepare('DELETE FROM media_library WHERE id = ?').run(id);
    const resolvedPath = path.resolve(UPLOADS_DIR, row.filename);
    if (resolvedPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolvedPath)) {
      try {
        fs.unlinkSync(resolvedPath);
      } catch {
        // Ignore filesystem race
      }
    }
    res.json({ ok: true });
  });

  // --- Frontend Serving (Vite Dev Middleware or Production Build) ---
  const distDir = path.resolve(ROOT_DIR, 'dist');
  const hasBuiltDist = fs.existsSync(path.resolve(distDir, 'index.html'));
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    (process.env.npm_lifecycle_event === 'start' && hasBuiltDist);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      '/assets',
      express.static(path.resolve(distDir, 'assets'), {
        maxAge: '1y',
        immutable: true,
      })
    );
    app.use(express.static(distDir, { index: false, maxAge: '1h' }));
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Joves de Vidreres CFS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
