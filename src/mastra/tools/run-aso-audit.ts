import { createTool } from '@mastra/core/tools'
import type { WorkflowStreamEvent } from '@mastra/core/stream'
import { z } from 'zod'
import { asoAuditReportSchema } from '../schemas/audit-report'

function extractProgressEvent(
  chunk: WorkflowStreamEvent,
): { step: string; message: string } | null {
  if (
    chunk.type !== 'workflow-step-output' &&
    chunk.type !== 'step-output'
  ) {
    return null
  }

  const payload = chunk.payload as Record<string, unknown> | undefined
  if (!payload) return null

  const candidate =
    payload.type === 'progress'
      ? payload
      : typeof payload.output === 'object' &&
          payload.output !== null &&
          'type' in payload.output &&
          (payload.output as Record<string, unknown>).type === 'progress'
        ? (payload.output as Record<string, unknown>)
        : null

  if (!candidate || typeof candidate.message !== 'string') return null

  return {
    step: String(candidate.step ?? 'working'),
    message: candidate.message,
  }
}

export const runAsoAuditTool = createTool({
  id: 'run-aso-audit',
  description:
    'Run the full ASO audit workflow after the user confirmed the app preview. Streams progress updates.',
  inputSchema: z.object({
    url: z.string().describe('Confirmed App Store URL'),
  }),
  outputSchema: z.object({
    status: z.literal('completed'),
    report: asoAuditReportSchema,
  }),
  execute: async (inputData, context) => {
    const { url } = inputData
    const { mastra, writer } = context ?? {}
    const workflow = mastra?.getWorkflow('asoAuditWorkflow')
    if (!workflow) {
      throw new Error('ASO audit workflow is not registered')
    }

    await writer?.write({
      type: 'audit-progress',
      step: 'start',
      message: 'Starting ASO audit workflow…',
    })

    const run = await workflow.createRun()
    const stream = run.stream({ inputData: { url } })

    for await (const chunk of stream.fullStream) {
      const progress = extractProgressEvent(chunk)
      if (progress) {
        await writer?.write({
          type: 'audit-progress',
          step: progress.step,
          message: progress.message,
        })
      }
    }

    const result = await stream.result

    const report =
      result.status === 'success' && result.result
        ? 'report' in result.result && result.result.report
          ? result.result.report
          : result.result
        : null

    if (!report || typeof report !== 'object' || !('overallScore' in report)) {
      throw new Error(
        result.status === 'failed'
          ? `Audit failed: ${result.error?.message ?? 'unknown error'}`
          : 'Audit workflow did not return a report',
      )
    }

    const typedReport = report as z.infer<typeof asoAuditReportSchema>

    await writer?.write({
      type: 'audit-complete',
      overallScore: typedReport.overallScore,
    })

    return { status: 'completed' as const, report: typedReport }
  },
})
