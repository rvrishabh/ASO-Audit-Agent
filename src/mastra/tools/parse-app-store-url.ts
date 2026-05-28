import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import { parseAppStoreUrl } from '../lib/app-store'

export const parseAppStoreUrlTool = createTool({
  id: 'parse-app-store-url',
  description:
    'Parse an Apple App Store URL into app id and country code. Use before fetching listing data.',
  inputSchema: z.object({
    url: z.string().describe('Full App Store URL from the user'),
  }),
  outputSchema: z.object({
    appId: z.string(),
    country: z.string(),
    url: z.string(),
  }),
  execute: async ({ url }) => parseAppStoreUrl(url),
})
