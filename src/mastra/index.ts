import { readFile } from 'node:fs/promises';
import { Mastra } from '@mastra/core/mastra';
import { registerApiRoute } from '@mastra/core/server';
import { handleResolve } from '../core/http.ts';
import { extractorAgent } from './agents/extractor.ts';
import { resolverAgent } from './agents/resolver.ts';
import { projectPath } from './paths.ts';
import { buildDeps } from './deps.ts';
import { resolveTicketWorkflow } from './workflows/resolve-ticket.ts';

export const mastra = new Mastra({
  agents: { extractorAgent, resolverAgent },
  workflows: { resolveTicketWorkflow },
  server: {
    apiRoutes: [
      registerApiRoute('/resolver', {
        method: 'GET',
        handler: async (c) => c.html(await readFile(projectPath('src/ui/index.html'), 'utf8')),
      }),
      registerApiRoute('/resolve', {
        method: 'POST',
        handler: async (c) => {
          const body = await c.req.json().catch(() => null);
          let deps;
          try {
            deps = buildDeps();
          } catch (err) {
            return c.json({ error: (err as Error).message }, 500);
          }
          const { status, body: out } = await handleResolve(body, deps);
          return c.json(out as object, status as 200);
        },
      }),
    ],
  },
});
