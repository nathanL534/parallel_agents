import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { tools, handleTool } from './tools.js';

const server = new Server(
  {
    name: 'agentcoord',
    version: '0.1.0',
  },
  {
    capabilities: {
      tools: {},
      prompts: {},
    },
  },
);

server.setRequestHandler('tools/list', async () => {
  return {
    tools: tools.map((tool) => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema,
    })),
  };
});

server.setRequestHandler('tools/call', async (request) => {
  const name = request?.params?.name;
  const input = request?.params?.arguments ?? {};
  const result = await handleTool(name, input);

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(result),
      },
    ],
  };
});

server.setRequestHandler('prompts/list', async () => {
  return {
    prompts: [
      {
        name: 'agentcoord-instructions',
        description: 'Operational coordination instructions for agentcoord usage.',
      },
    ],
  };
});

server.setRequestHandler('prompts/get', async (request) => {
  const name = request?.params?.name;
  if (name !== 'agentcoord-instructions') {
    throw new Error(`Unknown prompt: ${name}`);
  }

  return {
    messages: [
      {
        role: 'system',
        content: {
          type: 'text',
          text: 'You are coordinating with other agents on this repo via agentcoord. Rules: (1) Before writing any file, call claim_files to acquire a lease. (2) Call prewrite_check if unsure whether a file is free. (3) When done with a file, call release_files. (4) Prefer parallelizing independent tasks — use spawn_worker for implementation tasks touching 3+ files. (5) Use get_task_plan to see current task state.',
        },
      },
    ],
  };
});

export async function startMcpServer() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('agentcoord MCP server running');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  startMcpServer().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
