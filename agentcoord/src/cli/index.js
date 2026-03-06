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

function printTaskTable(tasks) {
  const rows = tasks.map((task) => ({
    id: String(task?.id ?? ''),
    title: String(task?.title ?? ''),
    status: String(task?.status ?? ''),
  }));

  const headers = { id: 'id', title: 'title', status: 'status' };
  const widths = {
    id: headers.id.length,
    title: headers.title.length,
    status: headers.status.length,
  };

  for (const row of rows) {
    widths.id = Math.max(widths.id, row.id.length);
    widths.title = Math.max(widths.title, row.title.length);
    widths.status = Math.max(widths.status, row.status.length);
  }

  const headerLine = `${headers.id.padEnd(widths.id)}  ${headers.title.padEnd(widths.title)}  ${headers.status.padEnd(widths.status)}`;
  const dividerLine = `${'-'.repeat(widths.id)}  ${'-'.repeat(widths.title)}  ${'-'.repeat(widths.status)}`;

  console.log(headerLine);
  console.log(dividerLine);

  for (const row of rows) {
    console.log(
      `${row.id.padEnd(widths.id)}  ${row.title.padEnd(widths.title)}  ${row.status.padEnd(widths.status)}`
    );
  }
}

function cmdStatus() {
  const socketPath = path.join(os.homedir(), '.agentcoord', 'coord.sock');
  const client = net.createConnection(socketPath);
  let buffer = '';

  client.on('connect', () => {
    const payload = {
      method: 'get_task_plan',
      params: {},
      id: 'agentcoord-cli-status',
    };
    client.write(`${JSON.stringify(payload)}\n`);
  });

  client.on('data', (chunk) => {
    buffer += chunk.toString('utf8');
    const newlineIndex = buffer.indexOf('\n');

    if (newlineIndex === -1) {
      return;
    }

    const line = buffer.slice(0, newlineIndex);
    client.end();

    try {
      const message = JSON.parse(line);
      const tasks = Array.isArray(message?.result) ? message.result : [];
      printTaskTable(tasks);
    } catch {
      console.log('Daemon not running. Run: agentcoord start');
    }
  });

  client.on('error', () => {
    console.log('Daemon not running. Run: agentcoord start');
  });
}

async function cmdMcp() {
  const { startMcpServer } = await import('../mcp/index.js');
  await startMcpServer();
}

export { cmdInit, cmdStart, cmdStatus, cmdMcp };
