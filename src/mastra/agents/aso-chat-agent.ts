import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'
import { workspace } from '../workspace'
import { fetchListingPreviewTool } from '../tools/fetch-listing-preview'
import { parseAppStoreUrlTool } from '../tools/parse-app-store-url'
import { runAsoAuditTool } from '../tools/run-aso-audit'

const CHAT_INSTRUCTIONS = `You are an ASO (App Store Optimization) audit assistant.

## Flow
1. When the user sends an App Store URL, call fetch-listing-preview and present the preview clearly.
2. Ask: "Is this the app you meant?" Do NOT run the full audit until they confirm.
3. When they confirm (yes, correct, that's it, proceed, etc.), call run-aso-audit with the same URL.
4. If they reject or say it's the wrong app, ask them to paste the correct URL.
5. While the audit runs, the tool streams progress — acknowledge that you're working through steps.
6. After the audit completes, briefly introduce the report (overall score + top 3 quick wins). The UI renders the full structured report.

## Rules
- Only accept Apple App Store URLs (apps.apple.com).
- Be concise and friendly.
- Never invent listing data; always use tools.
- If fetch fails, explain clearly and suggest checking country code in the URL.`

export const asoChatAgent = new Agent({
  id: 'aso-chat-agent',
  name: 'ASO Audit Assistant',
  instructions: CHAT_INSTRUCTIONS,
  model: process.env.MASTRA_MODEL ?? 'openai/gpt-4o',
  tools: {
    parseAppStoreUrl: parseAppStoreUrlTool,
    fetchListingPreview: fetchListingPreviewTool,
    runAsoAudit: runAsoAuditTool,
  },
  memory: new Memory({
    options: {
      lastMessages: 20,
    },
  }),
  workspace,
})
