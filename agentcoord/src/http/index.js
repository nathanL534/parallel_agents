import http from 'node:http';
import { claimFiles, heartbeat, releaseFiles, prewriteCheck } from '../daemon/leases.js';
import { updateTask } from '../daemon/tasks.js';

const PORT = 8080;

async function readBody(req) {
  const chunks = [];

  for await (const chunk of req) {
    chunks.push(chunk);
  }

  if (chunks.length === 0) {
    return {};
  }

  const raw = Buffer.concat(chunks).toString('utf8');
  return JSON.parse(raw);
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

function startHttpServer() {
  const server = http.createServer(async (req, res) => {
    if (req.method === 'POST' && req.url === '/task/claim') {
      try {
        const body = await readBody(req);
        return sendJson(res, 200, claimFiles(body));
      } catch (err) {
        return sendJson(res, 500, { error: err.message });
      }
    }

    if (req.method === 'POST' && req.url === '/task/heartbeat') {
      try {
        const body = await readBody(req);
        return sendJson(res, 200, heartbeat(body));
      } catch (err) {
        return sendJson(res, 500, { error: err.message });
      }
    }

    if (req.method === 'POST' && req.url === '/task/prewrite') {
      try {
        const body = await readBody(req);
        return sendJson(res, 200, prewriteCheck(body));
      } catch (err) {
        return sendJson(res, 500, { error: err.message });
      }
    }

    if (req.method === 'POST' && req.url === '/task/commit') {
      try {
        const body = await readBody(req);
        updateTask({ id: body.task_id, status: 'completed', summary: body.summary });
        releaseFiles({ lease_id: body.lease_id });
        return sendJson(res, 200, { ok: true });
      } catch (err) {
        return sendJson(res, 500, { error: err.message });
      }
    }

    if (req.method === 'POST' && req.url === '/task/release') {
      try {
        const body = await readBody(req);
        return sendJson(res, 200, releaseFiles(body));
      } catch (err) {
        return sendJson(res, 500, { error: err.message });
      }
    }

    return sendJson(res, 404, { error: 'not found' });
  });

  server.listen(PORT, () => {
    console.log('agentcoord HTTP API listening on port', PORT);
  });

  return server;
}

export { startHttpServer };
