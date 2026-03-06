#!/usr/bin/env node
/**
 * agentcoord benchmark
 * Compares uncoordinated vs coordinated multi-agent file writes
 * across multiple trials and agent counts, then generates a chart.
 */

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const TRIALS = 20;
const AGENT_COUNTS = [2, 5, 10, 20];
const TARGET_FILE = path.join(os.tmpdir(), 'agentcoord-bench-target.txt');
const RESULTS_DIR = path.join(path.dirname(__filename), 'results');

// ─── Worker thread ───────────────────────────────────────────────────────────

if (!isMainThread) {
  const { agentId, mode, httpPort } = workerData;

  (async () => {
    if (mode === 'uncoordinated') {
      await new Promise(r => setTimeout(r, Math.random() * 10));
      const existing = fs.existsSync(TARGET_FILE) ? fs.readFileSync(TARGET_FILE, 'utf8') : '';
      await new Promise(r => setTimeout(r, Math.random() * 5));
      fs.writeFileSync(TARGET_FILE, `${existing}agent-${agentId}\n`);
      parentPort.postMessage({ agentId, wrote: true });
      return;
    }

    if (mode === 'coordinated') {
      const start = performance.now();
      let claimRes;
      try {
        const res = await fetch(`http://localhost:${httpPort}/task/claim`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ files: [TARGET_FILE], agent: `agent-${agentId}`, ttlSeconds: 10 }),
        });
        claimRes = await res.json();
      } catch {
        parentPort.postMessage({ agentId, granted: false, latencyMs: -1, error: 'daemon unreachable' });
        return;
      }

      const latencyMs = +(performance.now() - start).toFixed(2);

      if (!claimRes.ok) {
        parentPort.postMessage({ agentId, granted: false, latencyMs, conflictFiles: claimRes.conflict_files });
        return;
      }

      await new Promise(r => setTimeout(r, Math.random() * 5));
      const existing = fs.existsSync(TARGET_FILE) ? fs.readFileSync(TARGET_FILE, 'utf8') : '';
      fs.writeFileSync(TARGET_FILE, `${existing}agent-${agentId}\n`);

      await fetch(`http://localhost:${httpPort}/task/release`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lease_id: claimRes.lease_id }),
      });

      parentPort.postMessage({ agentId, granted: true, latencyMs });
    }
  })();
}

// ─── Main thread ─────────────────────────────────────────────────────────────

if (isMainThread) {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });

  const allResults = [];

  console.log('agentcoord benchmark');
  console.log('====================');
  console.log(`Trials per config: ${TRIALS}`);
  console.log(`Agent counts: ${AGENT_COUNTS.join(', ')}`);
  console.log('');

  // ── Uncoordinated trials ──
  console.log('── Uncoordinated (no daemon) ──');
  for (const agentCount of AGENT_COUNTS) {
    let totalOverwrites = 0;

    for (let t = 0; t < TRIALS; t++) {
      fs.writeFileSync(TARGET_FILE, '');

      await new Promise((resolve) => {
        let done = 0;
        for (let i = 0; i < agentCount; i++) {
          const w = new Worker(__filename, {
            workerData: { agentId: i, mode: 'uncoordinated' },
          });
          w.on('message', () => {
            done++;
            if (done === agentCount) resolve();
          });
          w.on('error', () => { done++; if (done === agentCount) resolve(); });
        }
      });

      const lines = fs.readFileSync(TARGET_FILE, 'utf8').trim().split('\n').filter(Boolean);
      const overwrites = agentCount - lines.length;
      totalOverwrites += overwrites;
    }

    const avgOverwrites = +(totalOverwrites / TRIALS).toFixed(2);
    const conflictRate = +((avgOverwrites / agentCount) * 100).toFixed(1);
    console.log(`  ${agentCount} agents: avg ${avgOverwrites} overwrites/trial (${conflictRate}% data loss)`);
    allResults.push({ mode: 'uncoordinated', agentCount, avgOverwrites, conflictRate });
  }

  // ── Coordinated trials ──
  console.log('');
  console.log('── Coordinated (with agentcoord) ──');

  // Check daemon is running
  const HTTP_PORT = 8080;
  try {
    await fetch(`http://localhost:${HTTP_PORT}/task/prewrite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ files: ['__ping__'] }),
    });
  } catch {
    console.error('\nDaemon not running. Start it first: node src/daemon/index.js\n');
    process.exit(1);
  }

  for (const agentCount of AGENT_COUNTS) {
    let totalGranted = 0;
    let totalBlocked = 0;
    let totalLatencyMs = 0;
    let latencySamples = 0;
    let totalOverwrites = 0;

    for (let t = 0; t < TRIALS; t++) {
      fs.writeFileSync(TARGET_FILE, '');

      const results = await new Promise((resolve) => {
        const res = [];
        let done = 0;
        for (let i = 0; i < agentCount; i++) {
          const w = new Worker(__filename, {
            workerData: { agentId: i, mode: 'coordinated', httpPort: HTTP_PORT },
          });
          w.on('message', (msg) => {
            res.push(msg);
            done++;
            if (done === agentCount) resolve(res);
          });
          w.on('error', () => { done++; if (done === agentCount) resolve(res); });
        }
      });

      const granted = results.filter(r => r.granted).length;
      const blocked = results.filter(r => r.granted === false).length;
      totalGranted += granted;
      totalBlocked += blocked;

      for (const r of results) {
        if (r.latencyMs > 0) { totalLatencyMs += r.latencyMs; latencySamples++; }
      }

      const lines = fs.readFileSync(TARGET_FILE, 'utf8').trim().split('\n').filter(Boolean);
      const overwrites = granted - lines.length;
      totalOverwrites += Math.max(0, overwrites);
    }

    const avgLatency = latencySamples > 0 ? +(totalLatencyMs / latencySamples).toFixed(2) : 0;
    const avgOverwrites = +(totalOverwrites / TRIALS).toFixed(2);
    const conflictRate = +((avgOverwrites / agentCount) * 100).toFixed(1);
    console.log(`  ${agentCount} agents: avg ${avgOverwrites} overwrites/trial (${conflictRate}% data loss), avg lease latency ${avgLatency}ms`);
    allResults.push({ mode: 'coordinated', agentCount, avgOverwrites, conflictRate, avgLatency });
  }

  // ── Save raw results ──
  const resultsPath = path.join(RESULTS_DIR, 'results.json');
  fs.writeFileSync(resultsPath, JSON.stringify(allResults, null, 2));
  console.log(`\nRaw results saved to benchmark/results/results.json`);

  // ── Generate HTML chart ──
  const uncoord = allResults.filter(r => r.mode === 'uncoordinated');
  const coord = allResults.filter(r => r.mode === 'coordinated');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>agentcoord benchmark</title>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 900px; margin: 40px auto; padding: 0 20px; background: #0d1117; color: #e6edf3; }
    h1 { font-size: 1.4rem; margin-bottom: 4px; }
    p { color: #8b949e; margin-top: 4px; font-size: 0.9rem; }
    .charts { display: grid; grid-template-columns: 1fr 1fr; gap: 32px; margin-top: 32px; }
    .chart-box { background: #161b22; border: 1px solid #30363d; border-radius: 8px; padding: 20px; }
    canvas { max-height: 280px; }
    table { width: 100%; border-collapse: collapse; margin-top: 32px; font-size: 0.85rem; }
    th { text-align: left; padding: 8px 12px; border-bottom: 1px solid #30363d; color: #8b949e; }
    td { padding: 8px 12px; border-bottom: 1px solid #21262d; }
    .good { color: #3fb950; } .bad { color: #f85149; }
  </style>
</head>
<body>
  <h1>agentcoord benchmark</h1>
  <p>${TRIALS} trials per configuration &nbsp;·&nbsp; ${AGENT_COUNTS.join(', ')} concurrent agents &nbsp;·&nbsp; same-file write conflict test</p>

  <div class="charts">
    <div class="chart-box">
      <canvas id="conflictChart"></canvas>
    </div>
    <div class="chart-box">
      <canvas id="latencyChart"></canvas>
    </div>
  </div>

  <table>
    <tr><th>Mode</th><th>Agents</th><th>Avg overwrites/trial</th><th>Data loss %</th><th>Lease latency</th></tr>
    ${allResults.map(r => `
    <tr>
      <td>${r.mode}</td>
      <td>${r.agentCount}</td>
      <td class="${r.avgOverwrites > 0 ? 'bad' : 'good'}">${r.avgOverwrites}</td>
      <td class="${r.conflictRate > 0 ? 'bad' : 'good'}">${r.conflictRate}%</td>
      <td>${r.avgLatency != null ? r.avgLatency + 'ms' : '—'}</td>
    </tr>`).join('')}
  </table>

  <script>
    const labels = ${JSON.stringify(AGENT_COUNTS)};
    const uncoordData = ${JSON.stringify(uncoord.map(r => r.conflictRate))};
    const coordData = ${JSON.stringify(coord.map(r => r.conflictRate))};
    const latencyData = ${JSON.stringify(coord.map(r => r.avgLatency))};

    new Chart(document.getElementById('conflictChart'), {
      type: 'bar',
      data: {
        labels: labels.map(n => n + ' agents'),
        datasets: [
          { label: 'Without agentcoord', data: uncoordData, backgroundColor: '#f85149cc' },
          { label: 'With agentcoord', data: coordData, backgroundColor: '#3fb950cc' },
        ]
      },
      options: {
        plugins: { title: { display: true, text: 'Data Loss % (lower is better)', color: '#e6edf3' }, legend: { labels: { color: '#e6edf3' } } },
        scales: {
          x: { ticks: { color: '#8b949e' }, grid: { color: '#21262d' } },
          y: { ticks: { color: '#8b949e' }, grid: { color: '#21262d' }, title: { display: true, text: '% writes lost', color: '#8b949e' } }
        }
      }
    });

    new Chart(document.getElementById('latencyChart'), {
      type: 'line',
      data: {
        labels: labels.map(n => n + ' agents'),
        datasets: [{ label: 'Lease grant latency (ms)', data: latencyData, borderColor: '#58a6ff', backgroundColor: '#58a6ff22', tension: 0.3, fill: true }]
      },
      options: {
        plugins: { title: { display: true, text: 'Lease Grant Latency (ms)', color: '#e6edf3' }, legend: { labels: { color: '#e6edf3' } } },
        scales: {
          x: { ticks: { color: '#8b949e' }, grid: { color: '#21262d' } },
          y: { ticks: { color: '#8b949e' }, grid: { color: '#21262d' }, title: { display: true, text: 'ms', color: '#8b949e' } }
        }
      }
    });
  </script>
</body>
</html>`;

  const chartPath = path.join(RESULTS_DIR, 'chart.html');
  fs.writeFileSync(chartPath, html);
  console.log(`Chart saved to benchmark/results/chart.html`);
  console.log('\nOpen it in your browser to see the graphs.');
}
