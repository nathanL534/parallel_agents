import db from './db.js';

function createTask({ id, title }) {
  const now = Date.now();
  db.prepare(
    `INSERT INTO tasks (id, title, status, summary, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, title, 'ready', null, now, now);

  return { ok: true };
}

function updateTask({ id, status, summary = null }) {
  db.prepare(
    `UPDATE tasks
     SET status = ?, summary = ?, updated_at = ?
     WHERE id = ?`
  ).run(status, summary, Date.now(), id);

  return { ok: true };
}

function getTaskPlan() {
  return db.prepare('SELECT * FROM tasks ORDER BY created_at ASC').all();
}

function getTask({ id }) {
  return db.prepare('SELECT * FROM tasks WHERE id = ?').get(id) || null;
}

export { createTask, updateTask, getTaskPlan, getTask };
