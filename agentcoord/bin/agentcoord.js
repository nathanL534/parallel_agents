#!/usr/bin/env node

import { cmdInit, cmdStart, cmdStatus, cmdMcp } from '../src/cli/index.js';

(async () => {
  try {
    const cmd = process.argv[2];

    switch (cmd) {
      case 'init':
        await cmdInit();
        break;
      case 'start':
        await cmdStart();
        break;
      case 'status':
        await cmdStatus();
        break;
      case 'mcp':
        await cmdMcp();
        break;
      default:
        console.error(`Usage: agentcoord <command>
Commands:
  init    Initialize agentcoord in this project
  start   Start the coordination daemon
  status  Show active leases and task status
  mcp     Start the MCP server (used by Claude Code)`);
        process.exit(1);
    }
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
})();
