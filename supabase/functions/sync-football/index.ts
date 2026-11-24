import { createClient } from 'npm:@supabase/supabase-js@2'
import {
  type ApiMatchesResponse,
  type ApiScorersResponse,
  type ApiStandingsResponse,
  type ApiTeam,
  type ApiTeamsResponse,
  type CompetitionCode,
  type MatchRow,
  toMatchRow,
  toScorerRows,
  toStandingRows,
  toTeamRow,
} from '../_shared/football.ts'
import { detectEvents } from '../_shared/events.ts'
import { NEWS_FEEDS, newestNews, parseRss } from '../_shared/news.ts'

const COMPETITIONS: CompetitionCode[] = ['PL', 'PD']
const API_BASE = 'https://api.football-data.org/v4'
const MATCH_COLUMNS =
  'id, competition_code, season, matchday, utc_date, status, minute, home_team_id, away_team_id, home_score, away_score'

const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

// Free plan: 10 requests per minute. Each call is made once; a failure fails the sync.
async function footballApi<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'X-Auth-Token': Deno.env.get('FOOTBALL_DATA_API_KEY')! },
  })
  if (!response.ok) {
    throw new Error(`football-data.org ${path} -> ${response.status}: ${await response.text()}`)
  }
  return (await response.json()) as T
}

function check<T>(result: { data: T; error: { message: string } | null }, what: string): T {
  if (result.error) throw new Error(`${what}: ${result.error.message}`)
  return result.data
}

function isoDay(offsetDays: number): string {
  return new Date(Date.now() + offsetDays * 86_400_000).toISOString().slice(0, 10)
}

// Live mode owns matches in this window. Full mode skips them: if it stored a new score,
// the next live sync would see no change and the GOAL event would be lost.
function liveWindow() {
  return { from: isoDay(-2), to: isoDay(7) }
}

function inLiveWindow(utcDate: string): boolean {
  const { from, to } = liveWindow()
  const day = utcDate.slice(0, 10)
  return day >= from && day <= to
}

// Inserts teams that are not stored yet (existing rows are left unchanged) so match foreign keys never fail.
async function insertMissingTeams(matches: { code: CompetitionCode; teams: ApiTeam[] }[]) {
  const rows = new Map(matches.flatMap(({ code, teams }) => teams.map((t) => [t.id, toTeamRow(t, code)])))
  check(
    await supabase.from('teams').upsert([...rows.values()], { onConflict: 'id', ignoreDuplicates: true }),
    'insert teams',
  )
}

async function syncLive() {
  const { from, to } = liveWindow()
  const fetched = []
  for (const code of COMPETITIONS) {
    const { matches } = await footballApi<ApiMatchesResponse>(
      `/competitions/${code}/matches?dateFrom=${from}&dateTo=${to}`,
    )
    fetched.push({ code, matches })
  }
  if (fetched.every(({ matches }) => matches.length === 0)) return { matches: 0, events: 0 }

  await insertMissingTeams(
    fetched.map(({ code, matches }) => ({ code, teams: matches.flatMap((m) => [m.homeTeam, m.awayTeam]) })),
  )

  const rows = fetched.flatMap(({ code, matches }) => matches.map((m) => toMatchRow(m, code)))
  const stored = check(
    await supabase.from('matches').select(MATCH_COLUMNS).in('id', rows.map((r) => r.id)),
    'load matches',
  ) as MatchRow[]
  const storedById = new Map(stored.map((row) => [row.id, row]))
  const events = rows.flatMap((row) => detectEvents(storedById.get(row.id), row))

  const updatedAt = new Date().toISOString()
  check(
    await supabase.from('matches').upsert(rows.map((row) => ({ ...row, updated_at: updatedAt }))),
    'upsert matches',
  )
  if (events.length > 0) check(await supabase.from('match_events').insert(events), 'insert events')

  return { matches: rows.length, events: events.length }
}

async function syncFull() {
  const updatedAt = new Date().toISOString()
  const summary: Record<string, number> = { teams: 0, matches: 0, standings: 0, scorers: 0 }

  for (const code of COMPETITIONS) {
    const { teams } = await footballApi<ApiTeamsResponse>(`/competitions/${code}/teams`)
    const teamRows = teams.map((t) => ({ ...toTeamRow(t, code), updated_at: updatedAt }))
    check(await supabase.from('teams').upsert(teamRows), `upsert ${code} teams`)
    summary.teams += teamRows.length
  }

  for (const code of COMPETITIONS) {
    const response = await footballApi<ApiMatchesResponse>(`/competitions/${code}/matches`)
    const matches = response.matches.filter((m) => !inLiveWindow(m.utcDate))
    await insertMissingTeams([{ code, teams: matches.flatMap((m) => [m.homeTeam, m.awayTeam]) }])
    const rows = matches.map((m) => ({ ...toMatchRow(m, code), updated_at: updatedAt }))
    check(await supabase.from('matches').upsert(rows), `upsert ${code} matches`)
    summary.matches += rows.length
  }

  for (const code of COMPETITIONS) {
    const rows = toStandingRows(await footballApi<ApiStandingsResponse>(`/competitions/${code}/standings`), code)
    check(await supabase.from('standings').delete().eq('competition_code', code), `clear ${code} standings`)
    check(
      await supabase.from('standings').insert(rows.map((r) => ({ ...r, updated_at: updatedAt }))),
      `insert ${code} standings`,
    )
    summary.standings += rows.length
  }

  for (const code of COMPETITIONS) {
    const rows = toScorerRows(await footballApi<ApiScorersResponse>(`/competitions/${code}/scorers?limit=20`), code)
    check(await supabase.from('scorers').delete().eq('competition_code', code), `clear ${code} scorers`)
    check(
      await supabase.from('scorers').insert(rows.map((r) => ({ ...r, updated_at: updatedAt }))),
      `insert ${code} scorers`,
    )
    summary.scorers += rows.length
  }

  return { ...summary, ...(await syncNews()) }
}

// One broken feed should not hide the other two, so feed failures are logged and reported instead of thrown.
async function syncNews() {
  const results = await Promise.allSettled(
    NEWS_FEEDS.map(async ({ source, url }) => {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`${source} RSS -> ${response.status}`)
      return parseRss(await response.text(), source)
    }),
  )
  const failedFeeds = results.flatMap((r, i) => (r.status === 'rejected' ? [NEWS_FEEDS[i].source] : []))
  for (const r of results) if (r.status === 'rejected') console.error(r.reason)

  const rows = newestNews(results.flatMap((r) => (r.status === 'fulfilled' ? r.value : [])))
  check(await supabase.from('news').upsert(rows, { onConflict: 'link' }), 'upsert news')
  const weekAgo = new Date(Date.now() - 7 * 86_400_000).toISOString()
  check(await supabase.from('news').delete().lt('published_at', weekAgo), 'delete old news')

  return { news: rows.length, failedFeeds }
}

Deno.serve(async (req) => {
  if (req.headers.get('x-sync-secret') !== Deno.env.get('SYNC_SECRET')) {
    return new Response('Unauthorized', { status: 401 })
  }
  const mode = new URL(req.url).searchParams.get('mode') ?? 'live'
  if (mode !== 'live' && mode !== 'full') {
    return Response.json({ error: `Unknown mode "${mode}"` }, { status: 400 })
  }
  try {
    const summary = mode === 'live' ? await syncLive() : await syncFull()
    return Response.json({ mode, ...summary })
  } catch (error) {
    console.error(error)
    return Response.json({ mode, error: error instanceof Error ? error.message : String(error) }, { status: 500 })
  }
})
