---
name: aso-audit
description: Comprehensive App Store Optimization health audit with scored dimensions and prioritized recommendations
version: 1.0.0
tags:
  - aso
  - app-store
  - marketing
---

# ASO Audit Skill

When performing an App Store Optimization audit, follow this framework.

## Scoring dimensions (0–10 each, weighted to 100)

| Dimension | Weight |
|-----------|--------|
| Title (30 char limit) | 20% |
| Subtitle (30 char limit) | 15% |
| Keyword field (100 char, iOS) | 15% |
| Description | 10% |
| Screenshots | 15% |
| App preview video | 5% |
| Ratings & reviews | 15% |
| Icon | 5% |
| Conversion signals | 5% |
| Competitive position | 5% |

Overall score = sum of (dimension score × weight × 10), rounded to integer.

## Output sections

1. **ASO Score Card** — per-dimension scores with rationale and evidence
2. **Quick Wins** — 3–5 changes implementable today
3. **High-Impact Changes** — 3–5 changes needing more effort
4. **Strategic Recommendations** — 3–5 longer-term items
5. **Competitor Comparison** — table vs top 3 competitors

## Evidence rules

- Cite specific data from the listing context (ratings, screenshot count, description excerpt).
- For text changes include before/after examples.
- Note when keyword field or preview video cannot be verified from public data.

## Keyword field

The iOS keyword field is not public. Draft a recommended 100-character comma-separated field that avoids duplication with title/subtitle and follows Apple's rules (no spaces after commas, no category names, no "app", singular forms).
