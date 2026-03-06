import net from 'node:net';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { claimFiles, heartbeat, releaseFiles, prewriteCheck, getActiveLeases, expireStaleLeases } from './leases.js';
import { createTask, updateTask, getTaskPlan, getTask } from './tasks.js';
import { startHttpServer } from '../http/index.js';

const SOCKET_PATH = path.join(os.homedir(), '.agentcoord', 'coord.sock');

function startDaemon() {
  fs.rmSync(SOCKET_PATH, { force: true });
  fs.mkdirSync(path.dirname(SOCKET_PATH), { recursive: true });

  const handlers = {
    claim_files: claimFiles,
    release_files: releaseFiles,
    prewrite_check: prewriteCheck,
    heartbeat,
    get_task_plan: getTaskPlan,
    get_active_leases: getActiveLeases,
    create_task: createTask,
    update_task: updateTask,
    get_task: getTask,
  };

  const server = net.createServer((socket) => {
    let buffer = '';

    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');

      let newlineIndex = buffer.indexOf('\n');
      while (newlineIndex !== -1) {
        const line = buffer.slice(0, newlineIndex).trim();
        buffer = buffer.slice(newlineIndex + 1);

        if (!line) {
          newlineIndex = buffer.indexOf('\n');
          continue;
        }

        let message;
        try {
          message = JSON.parse(line);
        } catch (err) {
          socket.write(
            `${JSON.stringify({ id: null, error: err instanceof Error ? err.message : 'Invalid JSON' })}\n`
          );
          newlineIndex = buffer.indexOf('\n');
          continue;
        }

        const { method, params = {}, id } = message;

        try {
          const handler = handlers[method];
          if (!handler) {
            throw new Error(`Unknown method: ${method}`);
          }

          const result = handler(params);
          socket.write(`${JSON.stringify({ id, result })}\n`);
        } catch (err) {
          socket.write(
            `${JSON.stringify({ id, error: err instanceof Error ? err.message : String(err) })}\n`
          );
        }

        newlineIndex = buffer.indexOf('\n');
      }
    });
  });

  setInterval(() => {
    const expired = expireStaleLeases();
    if (expired > 0) console.log(`agentcoord: expired ${expired} stale lease(s)`);
  }, 30_000);

  server.listen(SOCKET_PATH, () => {
    startHttpServer();
    console.log('agentcoord daemon listening on', SOCKET_PATH);
  });

  return server;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  startDaemon();
}

export { startDaemon };
