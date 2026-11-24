import { describe, expect, it } from 'vitest'
import { newestNews, parseRss } from '../supabase/functions/_shared/news.ts'

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title><![CDATA[BBC Sport - Football]]></title>
    <link>https://www.bbc.co.uk/sport/football</link>
    <atom:link href="https://feeds.bbci.co.uk/sport/football/rss.xml" rel="self"/>
    <item>
      <title><![CDATA[Arsenal & Chelsea draw in <b>derby</b>]]></title>
      <link>https://www.bbc.co.uk/sport/football/articles/abc</link>
      <pubDate>Tue, 10 Nov 2026 21:45:00 GMT</pubDate>
    </item>
    <item>
      <title>Barcelona win 3-0 &amp; go top</title>
      <link><![CDATA[https://www.bbc.co.uk/sport/football/articles/def]]></link>
      <pubDate>Wed, 11 Nov 2026 08:00:00 +0000</pubDate>
    </item>
    <item>
      <title>No date here</title>
      <link>https://www.bbc.co.uk/sport/football/articles/ghi</link>
    </item>
  </channel>
</rss>`

describe('parseRss', () => {
  it('parses items, handles CDATA and entities, skips items without pubDate', () => {
    expect(parseRss(xml, 'BBC Sport')).toEqual([
      {
        title: 'Arsenal & Chelsea draw in <b>derby</b>',
        link: 'https://www.bbc.co.uk/sport/football/articles/abc',
        source: 'BBC Sport',
        published_at: '2026-11-10T21:45:00.000Z',
      },
      {
        title: 'Barcelona win 3-0 & go top',
        link: 'https://www.bbc.co.uk/sport/football/articles/def',
        source: 'BBC Sport',
        published_at: '2026-11-11T08:00:00.000Z',
      },
    ])
  })

  it('keeps the newest items, one per link', () => {
    const rows = parseRss(xml, 'BBC Sport')
    expect(newestNews([...rows, ...rows], 1).map((r) => r.link)).toEqual([
      'https://www.bbc.co.uk/sport/football/articles/def',
    ])
  })
})
