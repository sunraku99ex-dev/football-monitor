export interface NewsRow {
  title: string
  link: string
  source: string
  published_at: string
}

export const NEWS_FEEDS = [
  { source: 'BBC Sport', url: 'https://feeds.bbci.co.uk/sport/football/rss.xml' },
  { source: 'Sky Sports', url: 'https://www.skysports.com/rss/11095' },
  { source: 'ESPN', url: 'https://www.espn.com/espn/rss/soccer/news' },
]

const ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&apos;': "'",
  '&#39;': "'",
}

function tagText(item: string, tag: string): string | undefined {
  const match = item.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`))
  if (!match) return undefined
  const cdata = match[1].match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/)
  const text = cdata ? cdata[1] : match[1].replace(/&(amp|lt|gt|quot|apos|#39);/g, (e) => ENTITIES[e])
  return text.trim()
}

// Items without a title, link or valid pubDate are skipped.
export function parseRss(xml: string, source: string): NewsRow[] {
  const rows: NewsRow[] = []
  for (const [, item] of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)) {
    const title = tagText(item, 'title')
    const link = tagText(item, 'link')
    const pubDate = tagText(item, 'pubDate')
    if (!title || !link || !pubDate) continue
    const date = new Date(pubDate)
    if (Number.isNaN(date.getTime())) continue
    rows.push({ title, link, source, published_at: date.toISOString() })
  }
  return rows
}

// Newest first, one row per link.
export function newestNews(rows: NewsRow[], limit = 30): NewsRow[] {
  const byLink = new Map(rows.map((row) => [row.link, row]))
  return [...byLink.values()]
    .sort((a, b) => b.published_at.localeCompare(a.published_at))
    .slice(0, limit)
}
