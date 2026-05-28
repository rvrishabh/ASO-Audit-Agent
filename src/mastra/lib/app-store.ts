import type { ListingPreview } from '../schemas/audit-report'

const APP_STORE_URL_RE =
  /apps\.apple\.com\/([a-z]{2})\/app\/[^/]+\/id(\d+)/i

export type ParsedAppStoreUrl = {
  appId: string
  country: string
  url: string
}

export function parseAppStoreUrl(input: string): ParsedAppStoreUrl {
  const trimmed = input.trim()
  const match = trimmed.match(APP_STORE_URL_RE)
  if (!match) {
    throw new Error(
      'Invalid App Store URL. Expected format: https://apps.apple.com/us/app/name/id123456789',
    )
  }
  return {
    country: match[1].toLowerCase(),
    appId: match[2],
    url: trimmed.split('?')[0],
  }
}

export type ItunesLookupResult = {
  trackId: number
  trackName: string
  artistName: string
  sellerName?: string
  artworkUrl512?: string
  artworkUrl100?: string
  primaryGenreName: string
  genres: string[]
  description: string
  screenshotUrls: string[]
  ipadScreenshotUrls: string[]
  averageUserRating?: number
  userRatingCount?: number
  version: string
  releaseNotes?: string
  fileSizeBytes?: number
  languageCodesISO2A?: string[]
  contentAdvisoryRating?: string
  trackViewUrl: string
  currentVersionReleaseDate?: string
}

export async function fetchItunesLookup(
  appId: string,
  country: string,
): Promise<ItunesLookupResult> {
  const url = new URL('https://itunes.apple.com/lookup')
  url.searchParams.set('id', appId)
  url.searchParams.set('country', country)

  const res = await fetch(url.toString())
  if (!res.ok) {
    throw new Error(`iTunes lookup failed (${res.status})`)
  }

  const data = (await res.json()) as {
    resultCount: number
    results: ItunesLookupResult[]
  }

  if (!data.resultCount || !data.results[0]) {
    throw new Error(
      `No app found for id ${appId} in country ${country}. Check the URL and storefront.`,
    )
  }

  return data.results[0]
}

export async function fetchListingPreview(url: string): Promise<ListingPreview> {
  const { appId, country } = parseAppStoreUrl(url)
  const listing = await fetchItunesLookup(appId, country)
  const scraped = await scrapeAppStorePage(url).catch(() => null)

  return {
    appId,
    country,
    url,
    name: listing.trackName,
    developer: listing.sellerName ?? listing.artistName,
    iconUrl: listing.artworkUrl512 ?? listing.artworkUrl100,
    category: listing.primaryGenreName,
    subtitle: scraped?.subtitle,
    averageRating: listing.averageUserRating ?? null,
    ratingCount: listing.userRatingCount ?? null,
  }
}

export type ReviewSample = {
  title: string
  content: string
  rating: number
  version: string
  date: string
  author: string
}

export async function fetchRecentReviews(
  appId: string,
  country: string,
  maxPages = 2,
): Promise<ReviewSample[]> {
  const reviews: ReviewSample[] = []

  for (let page = 1; page <= maxPages; page++) {
    const url = `https://itunes.apple.com/${country}/rss/customerreviews/page=${page}/id=${appId}/sortBy=mostRecent/json`
    const res = await fetch(url)
    if (!res.ok) break

    const data = (await res.json()) as {
      feed?: {
        entry?: Array<{
          'im:rating'?: { label: string }
          title?: { label: string }
          content?: { label: string }
          'im:version'?: { label: string }
          updated?: { label: string }
          author?: { name?: { label: string } }
        }>
      }
    }

    const entries = data.feed?.entry ?? []
    for (const entry of entries) {
      const rating = Number(entry['im:rating']?.label)
      if (!rating || Number.isNaN(rating)) continue
      reviews.push({
        rating,
        title: entry.title?.label ?? '',
        content: entry.content?.label ?? '',
        version: entry['im:version']?.label ?? '',
        date: entry.updated?.label ?? '',
        author: entry.author?.name?.label ?? 'Anonymous',
      })
    }
  }

  return reviews.slice(0, 100)
}

export type CompetitorSummary = {
  trackId: number
  trackName: string
  artistName: string
  averageUserRating?: number
  userRatingCount?: number
  screenshotUrls: string[]
  primaryGenreName: string
}

export async function fetchCompetitors(
  appId: string,
  country: string,
  genre: string,
  limit = 3,
): Promise<CompetitorSummary[]> {
  const url = new URL('https://itunes.apple.com/search')
  url.searchParams.set('term', genre)
  url.searchParams.set('entity', 'software')
  url.searchParams.set('country', country)
  url.searchParams.set('limit', '25')

  const res = await fetch(url.toString())
  if (!res.ok) return []

  const data = (await res.json()) as { results: CompetitorSummary[] }
  return data.results
    .filter(r => String(r.trackId) !== appId)
    .sort((a, b) => (b.userRatingCount ?? 0) - (a.userRatingCount ?? 0))
    .slice(0, limit)
}

export type ScrapedPageData = {
  subtitle?: string
  promotionalText?: string
  markdown?: string
}

export async function scrapeAppStorePage(
  pageUrl: string,
): Promise<ScrapedPageData | null> {
  const apiKey = process.env.FIRECRAWL_API_KEY
  if (!apiKey) return null

  const res = await fetch('https://api.firecrawl.dev/v1/scrape', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      url: pageUrl,
      formats: ['markdown'],
      onlyMainContent: true,
    }),
  })

  if (!res.ok) return null

  const payload = (await res.json()) as {
    data?: { markdown?: string }
  }
  const markdown = payload.data?.markdown ?? ''
  const subtitleMatch = markdown.match(
    /(?:subtitle|tagline)[:\s]*([^\n]{1,80})/i,
  )

  return {
    markdown: markdown.slice(0, 12000),
    subtitle: subtitleMatch?.[1]?.trim(),
  }
}

export type FullListingContext = {
  preview: ListingPreview
  listing: ItunesLookupResult
  reviews: ReviewSample[]
  competitors: CompetitorSummary[]
  scraped: ScrapedPageData | null
}

export async function fetchFullListingContext(
  url: string,
): Promise<FullListingContext> {
  const preview = await fetchListingPreview(url)
  const [listing, reviews, competitors, scraped] = await Promise.all([
    fetchItunesLookup(preview.appId, preview.country),
    fetchRecentReviews(preview.appId, preview.country),
    fetchCompetitors(
      preview.appId,
      preview.country,
      preview.category,
    ),
    scrapeAppStorePage(url),
  ])

  return { preview, listing, reviews, competitors, scraped }
}

export function buildAuditContextPayload(ctx: FullListingContext): string {
  const { listing, reviews, competitors, scraped, preview } = ctx

  const reviewThemes = summarizeReviews(reviews)
  const competitorLines = competitors.map(
    c =>
      `- ${c.trackName} (${c.artistName}): ${c.averageUserRating?.toFixed(1) ?? 'N/A'}★, ${c.userRatingCount ?? 0} ratings, ${c.screenshotUrls.length} screenshots`,
  )

  return JSON.stringify(
    {
      preview,
      metadata: {
        title: listing.trackName,
        developer: listing.sellerName ?? listing.artistName,
        subtitle: preview.subtitle ?? '(not visible in public APIs — infer cautiously)',
        category: listing.primaryGenreName,
        genres: listing.genres,
        description: listing.description?.slice(0, 4000),
        releaseNotes: listing.releaseNotes?.slice(0, 1500),
        version: listing.version,
        screenshotCount: listing.screenshotUrls.length,
        ipadScreenshotCount: listing.ipadScreenshotUrls.length,
        averageRating: listing.averageUserRating,
        ratingCount: listing.userRatingCount,
        languages: listing.languageCodesISO2A,
        iconUrl: listing.artworkUrl512 ?? listing.artworkUrl100,
      },
      scrapedExcerpt: scraped?.markdown?.slice(0, 6000) ?? null,
      reviewSampleCount: reviews.length,
      reviewThemes,
      recentReviews: reviews.slice(0, 15),
      competitors: competitorLines,
      limitations: [
        'The 100-character iOS keyword field is not public; recommend a keyword field draft based on visible copy and category.',
        'App preview video presence may require page scrape inference.',
      ],
    },
    null,
    2,
  )
}

function summarizeReviews(reviews: ReviewSample[]): {
  praise: string[]
  complaints: string[]
  avgRecent: number | null
} {
  if (!reviews.length) {
    return { praise: [], complaints: [], avgRecent: null }
  }

  const praise: string[] = []
  const complaints: string[] = []
  let sum = 0

  for (const r of reviews) {
    sum += r.rating
    const snippet = `${r.title}: ${r.content}`.slice(0, 120)
    if (r.rating >= 4) praise.push(snippet)
    else if (r.rating <= 2) complaints.push(snippet)
  }

  return {
    praise: praise.slice(0, 5),
    complaints: complaints.slice(0, 5),
    avgRecent: sum / reviews.length,
  }
}
