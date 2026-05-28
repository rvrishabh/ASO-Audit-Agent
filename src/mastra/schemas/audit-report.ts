import { z } from 'zod'

export const dimensionScoreSchema = z.object({
  id: z.string(),
  label: z.string(),
  weight: z.number(),
  score: z.number().min(0).max(10),
  rationale: z.string(),
  evidence: z.array(z.string()),
})

export const recommendationSchema = z.object({
  title: z.string(),
  impact: z.enum(['quick-win', 'high-impact', 'strategic']),
  evidence: z.string(),
  before: z.string().optional(),
  after: z.string().optional(),
})

export const competitorRowSchema = z.object({
  name: z.string(),
  developer: z.string(),
  rating: z.number().nullable(),
  ratingCount: z.number().nullable(),
  screenshotCount: z.number(),
  notes: z.string(),
})

export const asoAuditReportSchema = z.object({
  appName: z.string(),
  appId: z.string(),
  country: z.string(),
  overallScore: z.number().min(0).max(100),
  dimensions: z.array(dimensionScoreSchema),
  quickWins: z.array(recommendationSchema),
  highImpact: z.array(recommendationSchema),
  strategic: z.array(recommendationSchema),
  competitors: z.array(competitorRowSchema),
  summary: z.string(),
})

export type AsoAuditReport = z.infer<typeof asoAuditReportSchema>
export type DimensionScore = z.infer<typeof dimensionScoreSchema>
export type Recommendation = z.infer<typeof recommendationSchema>

export const listingPreviewSchema = z.object({
  appId: z.string(),
  country: z.string(),
  url: z.string(),
  name: z.string(),
  developer: z.string(),
  iconUrl: z.string().optional(),
  category: z.string(),
  subtitle: z.string().optional(),
  averageRating: z.number().nullable(),
  ratingCount: z.number().nullable(),
})

export type ListingPreview = z.infer<typeof listingPreviewSchema>
