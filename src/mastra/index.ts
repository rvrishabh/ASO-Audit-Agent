import { Mastra } from '@mastra/core/mastra'
import { LibSQLStore } from '@mastra/libsql'
import { chatRoute } from '@mastra/ai-sdk'
import { registerApiRoute } from '@mastra/core/server'
import { asoChatAgent } from './agents/aso-chat-agent'
import { workspace } from './workspace'
import { asoAuditAgent } from './agents/aso-audit-agent'
import { asoAuditWorkflow } from './workflows/aso-audit-workflow'

export const mastra = new Mastra({
  agents: {
    asoChatAgent,
    asoAuditAgent,
  },
  workflows: {
    asoAuditWorkflow,
  },
  storage: new LibSQLStore({
    id: 'aso-storage',
    url: 'file:./mastra.db',
  }),
  workspace,
  server: {
    port: 4111,
    cors: {
      origin: [
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:5174',
        'http://127.0.0.1:5174',
      ],
      allowMethods: ['GET', 'POST', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'Authorization'],
    },
    apiRoutes: [
      chatRoute({
        path: '/chat/:agentId',
        version: 'v6',
      }),
      registerApiRoute('/health', {
        method: 'GET',
        handler: async () => {
          return Response.json({ ok: true })
        },
      }),
    ],
  },
})
