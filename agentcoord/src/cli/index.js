import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import { execSync, spawn } from 'node:child_process';

function cmdInit() {
  const templatePath = new URL('../../.agentcoord.json.template', import.meta.url);
  const projectName = path.basename(process.cwd());
  const renderedConfig = fs
    .readFileSync(templatePath, 'utf8')
    .replaceAll('{{projectName}}', projectName);

  fs.writeFileSync(path.join(process.cwd(), '.agentcoord.json'), renderedConfig, 'utf8');

  const mcpPath = path.join(process.cwd(), '.mcp.json');
  let mcpConfig = { mcpServers: {} };

  if (fs.existsSync(mcpPath)) {
    mcpConfig = JSON.parse(fs.readFileSync(mcpPath, 'utf8'));
  }

  if (!mcpConfig || typeof mcpConfig !== 'object') {
    mcpConfig = { mcpServers: {} };
  }

  if (!mcpConfig.mcpServers || typeof mcpConfig.mcpServers !== 'object') {
    mcpConfig.mcpServers = {};
  }

  mcpConfig.mcpServers.agentcoord = {
    command: 'agentcoord',
    args: ['mcp'],
  };

  fs.writeFileSync(`${mcpPath}`, `${JSON.stringify(mcpConfig, null, 2)}\n`, 'utf8');

  // Copy Claude agent files into .claude/agents/
  const agentsDir = path.join(process.cwd(), '.claude', 'agents');
  fs.mkdirSync(agentsDir, { recursive: true });
  const agentFiles = ['planner.md', 'spawn-workers.md'];
  const agentSourceDir = new URL('../../agents/', import.meta.url);
  for (const file of agentFiles) {
    const src = new URL(file, agentSourceDir);
    const dest = path.join(agentsDir, file);
    if (!fs.existsSync(dest)) {
      fs.copyFileSync(src, dest);
    }
  }
  console.log('Agent files written to .claude/agents/ (planner, spawn-workers)');

  if (process.platform === 'linux') {
    const systemdDir = path.join(os.homedir(), '.config', 'systemd', 'user');
    fs.mkdirSync(systemdDir, { recursive: true });
    const servicePath = path.join(systemdDir, 'agentcoord.service');
    const service = `[Unit]
Description=agentcoord coordination daemon

[Service]
ExecStart=agentcoord start
Restart=on-failure

[Install]
WantedBy=default.target
`;
    fs.writeFileSync(servicePath, service, 'utf8');
    console.log('Run: systemctl --user enable --now agentcoord');
  }

  if (process.platform === 'darwin') {
    const launchAgentsDir = path.join(os.homedir(), 'Library', 'LaunchAgents');
    const plistPath = path.join(launchAgentsDir, 'com.agentcoord.daemon.plist');

    fs.mkdirSync(launchAgentsDir, { recursive: true });

    let agentcoordCommand = 'agentcoord';
    try {
      const resolved = execSync('command -v agentcoord', { encoding: 'utf8' }).trim();
      if (resolved) {
        agentcoordCommand = resolved;
      }
    } catch {
      // Fall back to PATH lookup at launch time.
    }

    const plist = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>com.agentcoord.daemon</string>
  <key>ProgramArguments</key>
  <array>
    <string>${agentcoordCommand}</string>
    <string>start</string>
  </array>
  <key>RunAtLoad</key>
  <true/>
</dict>
</plist>
`;

    fs.writeFileSync(plistPath, plist, 'utf8');
    console.log('Run: launchctl load ~/Library/LaunchAgents/com.agentcoord.daemon.plist');
  }

  console.log('agentcoord initialized. Restart Claude Code to load the MCP server.');
}

function cmdStart() {
  const daemonEntry = fs.realpathSync(new URL('../daemon/index.js', import.meta.url));
  const child = spawn('node', [daemonEntry], {
    detached: true,
    stdio: 'ignore',
  });

  child.unref();
  console.log('agentcoord daemon started');
}

function printTable(rows, columns) {
  const widths = {};

  for (const column of columns) {
    widths[column.key] = column.header.length;
  }

  for (const row of rows) {
    for (const column of columns) {
      widths[column.key] = Math.max(widths[column.key], String(row[column.key] ?? '').length);
    }
  }

  const headerLine = columns
    .map((column) => column.header.padEnd(widths[column.key]))
    .join('  ');
  const dividerLine = columns
    .map((column) => '-'.repeat(widths[column.key]))
    .join('  ');

  console.log(headerLine);
  console.log(dividerLine);

  for (const row of rows) {
    const line = columns
      .map((column) => String(row[column.key] ?? '').padEnd(widths[column.key]))
      .join('  ');
    console.log(line);
  }
}

function formatLeaseFiles(files) {
  if (Array.isArray(files)) {
    return files.join(', ');
  }

  if (typeof files === 'string') {
    try {
      const parsed = JSON.parse(files);
      if (Array.isArray(parsed)) {
        return parsed.join(', ');
      }
      return files;
    } catch {
      return files;
    }
  }

  return '';
}

function cmdStatus() {
  const socketPath = path.join(os.homedir(), '.agentcoord', 'coord.sock');
  const client = net.createConnection(socketPath);
  let buffer = '';
  let done = false;

  const responses = {
    get_task_plan: null,
    get_active_leases: null,
  };

  function printAndExit() {
    if (done) {
      return;
    }

    const tasks = Array.isArray(responses.get_task_plan) ? responses.get_task_plan : [];
    const leases = Array.isArray(responses.get_active_leases) ? responses.get_active_leases : [];

    console.log('ACTIVE LEASES');
    if (leases.length === 0) {
      console.log('No active leases');
    } else {
      const now = Date.now();
      const leaseRows = leases.map((lease) => ({
        agent: String(lease?.agent ?? ''),
        files: formatLeaseFiles(lease?.files),
        expires_in: String(Math.max(0, Math.ceil((Number(lease?.expires_at ?? 0) - now) / 1000))),
      }));

      printTable(leaseRows, [
        { key: 'agent', header: 'agent' },
        { key: 'files', header: 'files' },
        { key: 'expires_in', header: 'expires_in' },
      ]);
    }

    console.log('');
    console.log('TASKS');
    if (tasks.length === 0) {
      console.log('No tasks');
    } else {
      const taskRows = tasks.map((task) => ({
        id: String(task?.id ?? ''),
        title: String(task?.title ?? ''),
        status: String(task?.status ?? ''),
      }));

      printTable(taskRows, [
        { key: 'id', header: 'id' },
        { key: 'title', header: 'title' },
        { key: 'status', header: 'status' },
      ]);
    }

    done = true;
    client.end();
  }

  client.on('connect', () => {
    const taskPayload = {
      method: 'get_task_plan',
      params: {},
      id: 'agentcoord-cli-status-tasks',
    };
    const leasePayload = {
      method: 'get_active_leases',
      params: {},
      id: 'agentcoord-cli-status-leases',
    };

    client.write(`${JSON.stringify(taskPayload)}\n`);
    client.write(`${JSON.stringify(leasePayload)}\n`);
  });

  client.on('data', (chunk) => {
    buffer += chunk.toString('utf8');

    let newlineIndex = buffer.indexOf('\n');
    while (newlineIndex !== -1) {
      const line = buffer.slice(0, newlineIndex).trim();
      buffer = buffer.slice(newlineIndex + 1);

      if (!line) {
        newlineIndex = buffer.indexOf('\n');
        continue;
      }

      try {
        const message = JSON.parse(line);
        if (message.id === 'agentcoord-cli-status-tasks') {
          responses.get_task_plan = message.error
            ? []
            : Array.isArray(message.result)
              ? message.result
              : [];
        }
        if (message.id === 'agentcoord-cli-status-leases') {
          responses.get_active_leases = message.error
            ? []
            : Array.isArray(message.result)
              ? message.result
              : [];
        }
      } catch {
        console.log('Daemon not running. Run: agentcoord start');
        done = true;
        client.end();
        return;
      }

      if (responses.get_task_plan !== null && responses.get_active_leases !== null) {
        printAndExit();
        return;
      }

      newlineIndex = buffer.indexOf('\n');
    }
  });

  client.on('error', () => {
    if (!done) {
      done = true;
      console.log('Daemon not running. Run: agentcoord start');
    }
  });
}

async function cmdMcp() {
  const { startMcpServer } = await import('../mcp/index.js');
  await startMcpServer();
}

export { cmdInit, cmdStart, cmdStatus, cmdMcp };
