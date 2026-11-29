import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export interface OpenDatabaseResult {
  db: DatabaseSync;
  quarantinedPath: string | null;
}

export interface SalvageSummary {
  siteStateRows: number;
  adminConfigRows: number;
  mediaRows: number;
}

function isIntegrityOk(db: DatabaseSync): boolean {
  try {
    const row = db.prepare('PRAGMA quick_check').get() as { quick_check?: string } | undefined;
    return row?.quick_check === 'ok';
  } catch {
    return false;
  }
}

function moveIfExists(src: string, dest: string): void {
  if (fs.existsSync(src)) {
    fs.renameSync(src, dest);
  }
}

/**
 * Opens a SQLite database with WAL mode and automatic corruption detection.
 * If the existing database or WAL is corrupted, it quarantines the broken files
 * under a timestamped `.corrupt-*` backup name and opens a clean replacement DB.
 */
export function openResilientDatabase(dbPath: string): OpenDatabaseResult {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  let db: DatabaseSync | null = null;
  try {
    db = new DatabaseSync(dbPath);
    if (isIntegrityOk(db)) {
      db.exec('PRAGMA journal_mode = WAL');
      return { db, quarantinedPath: null };
    }
  } catch {
    // Fall through to quarantine & recreate
  }

  try {
    db?.close();
  } catch {
    // Ignore close errors on corrupt handle
  }

  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const quarantinedPath = `${dbPath}.corrupt-${stamp}`;
  moveIfExists(dbPath, quarantinedPath);
  moveIfExists(`${dbPath}-wal`, `${quarantinedPath}-wal`);
  moveIfExists(`${dbPath}-shm`, `${quarantinedPath}-shm`);

  const freshDb = new DatabaseSync(dbPath);
  freshDb.exec('PRAGMA journal_mode = WAL');
  return {
    db: freshDb,
    quarantinedPath: fs.existsSync(quarantinedPath) ? quarantinedPath : null,
  };
}

/**
 * Best-effort salvage of readable rows from a quarantined SQLite backup into a fresh DB.
 */
export function salvageFromBackup(backupPath: string, targetDb: DatabaseSync): SalvageSummary {
  const summary: SalvageSummary = {
    siteStateRows: 0,
    adminConfigRows: 0,
    mediaRows: 0,
  };

  if (!backupPath || !fs.existsSync(backupPath)) {
    return summary;
  }

  let backupDb: DatabaseSync | null = null;
  try {
    backupDb = new DatabaseSync(backupPath, { readOnly: true });

    try {
      const rows = backupDb
        .prepare('SELECT key, value, updated_at FROM site_state')
        .all() as Array<{ key: string; value: string; updated_at: string }>;
      const insert = targetDb.prepare(
        'INSERT OR REPLACE INTO site_state (key, value, updated_at) VALUES (?, ?, ?)'
      );
      for (const row of rows) {
        if (typeof row.key === 'string' && typeof row.value === 'string') {
          insert.run(row.key, row.value, row.updated_at || new Date().toISOString());
          summary.siteStateRows += 1;
        }
      }
    } catch {
      // Ignore unreadable table
    }

    try {
      const rows = backupDb
        .prepare('SELECT key, value FROM admin_config')
        .all() as Array<{ key: string; value: string }>;
      const insert = targetDb.prepare('INSERT OR REPLACE INTO admin_config (key, value) VALUES (?, ?)');
      for (const row of rows) {
        if (typeof row.key === 'string' && typeof row.value === 'string') {
          insert.run(row.key, row.value);
          summary.adminConfigRows += 1;
        }
      }
    } catch {
      // Ignore unreadable table
    }

    try {
      const rows = backupDb
        .prepare(
          `SELECT id, filename, original_name, mime_type, size_bytes, url, alt_ca, alt_es, category, created_at
           FROM media_library`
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
      const insert = targetDb.prepare(
        `INSERT OR REPLACE INTO media_library
         (id, filename, original_name, mime_type, size_bytes, url, alt_ca, alt_es, category, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const r of rows) {
        insert.run(
          r.id,
          r.filename,
          r.original_name,
          r.mime_type,
          r.size_bytes,
          r.url,
          r.alt_ca || '',
          r.alt_es || '',
          r.category || 'general',
          r.created_at || new Date().toISOString()
        );
        summary.mediaRows += 1;
      }
    } catch {
      // Ignore unreadable table
    }
  } catch {
    // Backup itself could not be opened
  } finally {
    try {
      backupDb?.close();
    } catch {
      // Ignore close error
    }
  }

  return summary;
}
