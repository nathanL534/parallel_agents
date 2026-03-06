import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';

const tools = [
  {
    name: 'claim_files',
    description: 'Claim one or more files for a limited time lease.',
    inputSchema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { type: 'string' },
        },
        agent: { type: 'string' },
        ttlSeconds: { type: 'number', default: 60 },
      },
      required: ['files', 'agent'],
      additionalProperties: false,
    },
  },
  {
    name: 'release_files',
    description: 'Release a previously acquired file lease.',
    inputSchema: {
      type: 'object',
      properties: {
        lease_id: { type: 'string' },
      },
      required: ['lease_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'prewrite_check',
    description: 'Check whether files are safe to write before changes.',
    inputSchema: {
      type: 'object',
      properties: {
        files: {
          type: 'array',
          items: { type: 'string' },
        },
      },
      required: ['files'],
      additionalProperties: false,
    },
  },
  {
    name: 'get_task_plan',
    description: 'Fetch the current task plan from the coordinator.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: 'spawn_worker',
    description: 'Spawn a background worker for a task.',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: { type: 'string' },
        prompt: { type: 'string' },
      },
      required: ['task_id', 'prompt'],
      additionalProperties: false,
    },
  },
  {
    name: 'worker_status',
    description: 'Get status for workers managed by the coordinator.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
];

function callCoordinator(method, params = {}) {
  const socketPath = path.join(os.homedir(), '.agentcoord', 'coord.sock');

  return new Promise((resolve, reject) => {
    const client = net.createConnection(socketPath);
    let buffer = '';

    client.on('connect', () => {
      const payload = {
        method,
        params,
        id: randomUUID(),
      };
      client.write(`${JSON.stringify(payload)}\n`);
    });

    client.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      const newlineIndex = buffer.indexOf('\n');
      if (newlineIndex === -1) return;

      const line = buffer.slice(0, newlineIndex);
      client.end();

      try {
        const parsed = JSON.parse(line);
        resolve(parsed.result);
      } catch (err) {
        reject(err);
      }
    });

    client.on('error', (err) => {
      reject(err);
    });
  });
}

async function handleTool(name, params = {}) {
  if (
    name === 'claim_files' ||
    name === 'release_files' ||
    name === 'prewrite_check' ||
    name === 'get_task_plan'
  ) {
    return callCoordinator(name, params);
  }

  if (name === 'spawn_worker') {
    const { task_id, prompt } = params;
    const child = spawn('codex', ['exec', '--full-auto', prompt], {
      detached: true,
      stdio: 'ignore',
    });
    child.unref();
    await callCoordinator('update_task', { id: task_id, status: 'in_progress' });
    return { ok: true, pid: child.pid };
  }

  if (name === 'worker_status') {
    return callCoordinator('get_active_leases', {});
  }

  throw new Error(`Unknown tool: ${name}`);
}

export { tools, handleTool };
