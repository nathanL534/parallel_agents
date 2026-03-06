import Database from 'better-sqlite3';
import { homedir } from 'os';
import { mkdirSync } from 'fs';

const home = homedir();
const dir = `${home}/.agentcoord`;
mkdirSync(dir, { recursive: true });

const db = new Database(`${dir}/state.db`);

db.exec(`
  CREATE TABLE IF NOT EXISTS leases (
    id TEXT PRIMARY KEY,
    files TEXT,
    agent TEXT,
    acquired_at INTEGER,
    expires_at INTEGER,
    released INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT,
    status TEXT,
    summary TEXT,
    created_at INTEGER,
    updated_at INTEGER
  );
`);

export default db;
