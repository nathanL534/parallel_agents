import db from './db.js';
import { randomUUID } from 'node:crypto';

function overlappingFiles(files, leaseRows) {
  const target = new Set(files);
  const overlaps = new Set();

  for (const row of leaseRows) {
    let leasedFiles = [];
    try {
      leasedFiles = JSON.parse(row.files || '[]');
    } catch {
      leasedFiles = [];
    }

    for (const file of leasedFiles) {
      if (target.has(file)) {
        overlaps.add(file);
      }
    }
  }

  return [...overlaps];
}

function conflictingLeases(files) {
  const now = Date.now();
  const rows = db
    .prepare('SELECT * FROM leases WHERE released = 0 AND expires_at > ?')
    .all(now);

  return rows.filter((row) => {
    let leasedFiles = [];
    try {
      leasedFiles = JSON.parse(row.files || '[]');
    } catch {
      leasedFiles = [];
    }

    return leasedFiles.some((file) => files.includes(file));
  });
}

function getActiveLeases() {
  return db
    .prepare('SELECT * FROM leases WHERE released = 0 AND expires_at > ? ORDER BY acquired_at ASC')
    .all(Date.now());
}

function claimFiles({ files, agent, ttlSeconds = 60 }) {
  const conflicts = conflictingLeases(files);

  if (conflicts.length > 0) {
    return {
      ok: false,
      lease_id: null,
      conflict_files: overlappingFiles(files, conflicts),
    };
  }

  const now = Date.now();
  const lease_id = randomUUID();

  db.prepare(
    'INSERT INTO leases (id, files, agent, acquired_at, expires_at, released) VALUES (?, ?, ?, ?, ?, 0)'
  ).run(lease_id, JSON.stringify(files), agent, now, now + ttlSeconds * 1000);

  return {
    ok: true,
    lease_id,
    conflict_files: [],
  };
}

function heartbeat({ lease_id }) {
  db.prepare('UPDATE leases SET expires_at = ? WHERE id = ?').run(Date.now() + 60000, lease_id);

  return { ok: true };
}

function releaseFiles({ lease_id }) {
  db.prepare('UPDATE leases SET released = 1 WHERE id = ?').run(lease_id);

  return { ok: true };
}

function prewriteCheck({ files }) {
  const conflicts = conflictingLeases(files);

  return {
    ok: conflicts.length === 0,
    conflicts,
  };
}

function expireStaleLeases() {
  const { changes } = db
    .prepare('UPDATE leases SET released = 1 WHERE released = 0 AND expires_at < ?')
    .run(Date.now());
  return changes;
}

export { claimFiles, heartbeat, releaseFiles, prewriteCheck, getActiveLeases, expireStaleLeases };
