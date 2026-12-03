// app/lib/nhl.ts
/* ---------- Données : LNH du jour ---------- */
export interface NhlRow {
  id: number;
  away: string;
  home: string;
  awayScore: number | null;
  homeScore: number | null;
  status: string;
  live: boolean;
}

export interface NhlResult {
  id: number;
  away: string;
  home: string;
  awayScore: number;
  homeScore: number;
  /** '', 'Prol.' ou 'TB' */
  suffix: string;
}

export interface NhlLive {
  id: number;
  away: string;
  home: string;
  awayScore: number;
  homeScore: number;
  /** Ex. « 2e 12:34 » ou « Entracte » */
  status: string;
}

export interface NhlSummary {
  total: number;
  live: number;
  rows: NhlRow[];
  /** Matchs en cours, affichés en premier dans le bandeau LNH */
  liveGames: NhlLive[];
  results: NhlResult[];
}


function periodShort(n: number | null, type: string): string {
  if (type === 'OT') return 'Prol.';
  if (type === 'SO') return 'TB';
  if (n === 1) return '1re';
  return n ? `${n}e` : '';
}

export async function getNhlSummary(fresh = false): Promise<NhlSummary | null> {
  try {
    // fresh = true : appel direct à l'API, jamais mis en cache (utilisé par /api/nhl)
    const res = await fetch(
      'https://api-web.nhle.com/v1/score/now',
      fresh ? { cache: 'no-store' } : { next: { revalidate: 30 } }
    );
    if (!res.ok) return null;
    /* eslint-disable @typescript-eslint/no-explicit-any */
    const json: any = await res.json();
    const games: any[] = json.games ?? [];

    const isLive = (g: any) => g.gameState === 'LIVE' || g.gameState === 'CRIT';
    const isFuture = (g: any) => g.gameState === 'FUT' || g.gameState === 'PRE';
    const rank = (g: any) => (isLive(g) ? 0 : isFuture(g) ? 1 : 2);

    const rows: NhlRow[] = [...games]
      .sort((a, b) => rank(a) - rank(b) || String(a.startTimeUTC).localeCompare(String(b.startTimeUTC)))
      .slice(0, 4)
      .map((g) => {
        let status = 'Final';
        if (isLive(g)) {
          const p = periodShort(g.periodDescriptor?.number ?? null, g.periodDescriptor?.periodType ?? 'REG');
          status = g.clock?.inIntermission ? 'Entracte' : `${p} ${g.clock?.timeRemaining ?? ''}`.trim();
        } else if (isFuture(g)) {
          status = new Intl.DateTimeFormat('fr-CA', {
            hour: 'numeric',
            minute: '2-digit',
            timeZone: 'America/Toronto',
          }).format(new Date(g.startTimeUTC));
        } else if (g.gameOutcome?.lastPeriodType === 'OT') {
          status = 'Final / Prol.';
        } else if (g.gameOutcome?.lastPeriodType === 'SO') {
          status = 'Final / TB';
        }
        return {
          id: g.id,
          away: g.awayTeam?.abbrev ?? '',
          home: g.homeTeam?.abbrev ?? '',
          awayScore: typeof g.awayTeam?.score === 'number' ? g.awayTeam.score : null,
          homeScore: typeof g.homeTeam?.score === 'number' ? g.homeTeam.score : null,
          status,
          live: isLive(g),
        };
      });

    const results: NhlResult[] = games
      .filter(
        (g) =>
          (g.gameState === 'FINAL' || g.gameState === 'OFF') &&
          // dernières 24 h (début du match + ~3 h de durée)
          Date.now() - new Date(g.startTimeUTC).getTime() <= 27 * 3_600_000 &&
          typeof g.awayTeam?.score === 'number' &&
          typeof g.homeTeam?.score === 'number'
      )
      .sort((a, b) => String(b.startTimeUTC).localeCompare(String(a.startTimeUTC)))
      .slice(0, 10)
      .map((g) => ({
        id: g.id,
        away: g.awayTeam.abbrev ?? '',
        home: g.homeTeam.abbrev ?? '',
        awayScore: g.awayTeam.score,
        homeScore: g.homeTeam.score,
        suffix:
          g.gameOutcome?.lastPeriodType === 'OT' ? 'Prol.' : g.gameOutcome?.lastPeriodType === 'SO' ? 'TB' : '',
      }));

    const liveGames: NhlLive[] = games
      .filter(isLive)
      .sort((a, b) => String(a.startTimeUTC).localeCompare(String(b.startTimeUTC)))
      .map((g) => {
        const p = periodShort(g.periodDescriptor?.number ?? null, g.periodDescriptor?.periodType ?? 'REG');
        return {
          id: g.id,
          away: g.awayTeam?.abbrev ?? '',
          home: g.homeTeam?.abbrev ?? '',
          awayScore: typeof g.awayTeam?.score === 'number' ? g.awayTeam.score : 0,
          homeScore: typeof g.homeTeam?.score === 'number' ? g.homeTeam.score : 0,
          status: g.clock?.inIntermission ? 'Entracte' : `${p} ${g.clock?.timeRemaining ?? ''}`.trim(),
        };
      });

    return { total: games.length, live: liveGames.length, rows, liveGames, results };
    /* eslint-enable @typescript-eslint/no-explicit-any */
  } catch {
    return null;
  }
}
