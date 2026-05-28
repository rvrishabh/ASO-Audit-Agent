import { createStep, createWorkflow } from '@mastra/core/workflows'
import { z } from 'zod'
import {
  buildAuditContextPayload,
  fetchFullListingContext,
} from '../lib/app-store'
import { asoAuditReportSchema } from '../schemas/audit-report'

const collectDataStep = createStep({
  id: 'collect-data',
  inputSchema: z.object({ url: z.string() }),
  outputSchema: z.object({
    contextPayload: z.string(),
    appName: z.string(),
  }),
  execute: async ({ inputData, writer }) => {
    writer.write({
      type: 'progress',
      step: 'collect-data',
      message: 'Fetching App Store metadata, reviews, and competitors…',
    })

    const ctx = await fetchFullListingContext(inputData.url)

    writer.write({
      type: 'progress',
      step: 'collect-data',
      message: `Collected ${ctx.reviews.length} recent reviews and ${ctx.competitors.length} competitor listings.`,
    })

    return {
      contextPayload: buildAuditContextPayload(ctx),
      appName: ctx.preview.name,
    }
  },
})

const runAuditStep = createStep({
  id: 'run-audit',
  inputSchema: z.object({
    contextPayload: z.string(),
    appName: z.string(),
  }),
  outputSchema: asoAuditReportSchema,
  execute: async ({ inputData, mastra, writer }) => {
    writer.write({
      type: 'progress',
      step: 'run-audit',
      message: 'Analyzing listing against ASO framework (10 dimensions)…',
    })

    const agent = mastra.getAgent('asoAuditAgent')
    const result = await agent.generate(
      `Run a full ASO audit for "${inputData.appName}".\n\nListing context:\n${inputData.contextPayload}`,
      {
        structuredOutput: { schema: asoAuditReportSchema },
      },
    )

    const report = result.object
    if (!report) {
      throw new Error('Audit agent did not return structured output')
    }

    writer.write({
      type: 'progress',
      step: 'run-audit',
      message: `Audit complete — overall score ${report.overallScore}/100.`,
    })

    return report
  },
})

export const asoAuditWorkflow = createWorkflow({
  id: 'aso-audit-workflow',
  inputSchema: z.object({ url: z.string() }),
  outputSchema: asoAuditReportSchema,
})
  .then(collectDataStep)
  .then(runAuditStep)
  .commit()
