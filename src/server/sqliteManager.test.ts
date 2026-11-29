import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openResilientDatabase, salvageFromBackup } from './sqliteManager';

test('openResilientDatabase opens healthy SQLite file in WAL mode', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jdv-sqlite-ok-'));
  const dbPath = path.join(tmpDir, 'club.sqlite');
  try {
    const { db, quarantinedPath } = openResilientDatabase(dbPath);
    assert.equal(quarantinedPath, null);
    db.exec('CREATE TABLE t (id INTEGER PRIMARY KEY, name TEXT)');
    db.prepare('INSERT INTO t (name) VALUES (?)').run('Joves');
    const row = db.prepare('SELECT name FROM t').get() as { name: string };
    assert.equal(row.name, 'Joves');
    db.close();
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('openResilientDatabase quarantines corrupted SQLite file and opens a clean replacement', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'jdv-sqlite-corrupt-'));
  const dbPath = path.join(tmpDir, 'club.sqlite');
  try {
    fs.writeFileSync(dbPath, 'not a valid sqlite database payload');
    const { db, quarantinedPath } = openResilientDatabase(dbPath);
    assert.ok(quarantinedPath && fs.existsSync(quarantinedPath));
    const check = db.prepare('PRAGMA quick_check').get() as { quick_check?: string } | undefined;
    assert.equal(check?.quick_check, 'ok');
    db.exec(`
      CREATE TABLE site_state (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL);
      CREATE TABLE admin_config (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      CREATE TABLE media_library (
        id TEXT PRIMARY KEY, filename TEXT NOT NULL, original_name TEXT NOT NULL,
        mime_type TEXT NOT NULL, size_bytes INTEGER NOT NULL, url TEXT NOT NULL,
        alt_ca TEXT NOT NULL DEFAULT '', alt_es TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL DEFAULT 'general', created_at TEXT NOT NULL
      );
    `);
    const summary = salvageFromBackup(quarantinedPath, db);
    assert.deepEqual(summary, { siteStateRows: 0, adminConfigRows: 0, mediaRows: 0 });
    db.close();
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
