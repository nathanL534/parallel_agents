import { homedir } from 'os';
import { mkdirSync } from 'fs';
import { createRequire } from 'module';

const home = homedir();
const dir = `${home}/.agentcoord`;
mkdirSync(dir, { recursive: true });

const require = createRequire(import.meta.url);

let db;
try {
  const Database = require('better-sqlite3');
  db = new Database(`${dir}/state.db`);
} catch (err) {
  console.error(
    `\n[agentcoord] Failed to load native dependency better-sqlite3.\nFix: npm install -g node-gyp, then reinstall agentcoord.\nError: ${err.message}\n`
  );
  process.exit(1);
}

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
