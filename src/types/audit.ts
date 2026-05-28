export type ListingPreview = {
  appId: string
  country: string
  url: string
  name: string
  developer: string
  iconUrl?: string
  category: string
  subtitle?: string
  averageRating: number | null
  ratingCount: number | null
}

export type DimensionScore = {
  id: string
  label: string
  weight: number
  score: number
  rationale: string
  evidence: string[]
}

export type Recommendation = {
  title: string
  impact: 'quick-win' | 'high-impact' | 'strategic'
  evidence: string
  before?: string
  after?: string
}

export type CompetitorRow = {
  name: string
  developer: string
  rating: number | null
  ratingCount: number | null
  screenshotCount: number
  notes: string
}

export type AsoAuditReport = {
  appName: string
  appId: string
  country: string
  overallScore: number
  dimensions: DimensionScore[]
  quickWins: Recommendation[]
  highImpact: Recommendation[]
  strategic: Recommendation[]
  competitors: CompetitorRow[]
  summary: string
}

export type AuditProgress = {
  step: string
  message: string
}
