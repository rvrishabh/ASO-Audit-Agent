import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import { fetchListingPreview } from '../lib/app-store'
import { listingPreviewSchema } from '../schemas/audit-report'

export const fetchListingPreviewTool = createTool({
  id: 'fetch-listing-preview',
  description:
    'Fetch surface-level App Store metadata (name, developer, icon, category, country) for user confirmation.',
  inputSchema: z.object({
    url: z.string(),
  }),
  outputSchema: z.object({
    preview: listingPreviewSchema,
    confirmationMessage: z.string(),
  }),
  execute: async ({ url }) => {
    const preview = await fetchListingPreview(url)
    return {
      preview,
      confirmationMessage: `I found **${preview.name}** by ${preview.developer} (${preview.category}, ${preview.country.toUpperCase()} storefront). Is this the app you want me to audit?`,
    }
  },
})
