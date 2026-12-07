// app/components/NhlTicker.tsx
'use client';

import { useEffect, useState } from 'react';
import type { NhlLive, NhlResult, NhlSummary } from '../lib/nhl';

const ACCENT = '#8fd0ff';

/** Noms courts des équipes (surnoms), clé : abréviation de l’API de la LNH */
const NHL_NAMES: Record<string, string> = {
  ANA: 'Ducks',
  BOS: 'Bruins',
  BUF: 'Sabres',
  CGY: 'Flames',
  CAR: 'Hurricanes',
  CHI: 'Blackhawks',
  COL: 'Avalanche',
  CBJ: 'Blue Jackets',
  DAL: 'Stars',
  DET: 'Red Wings',
  EDM: 'Oilers',
  FLA: 'Panthers',
  LAK: 'Kings',
  MIN: 'Wild',
  MTL: 'Canadiens',
  NSH: 'Predators',
  NJD: 'Devils',
  NYI: 'Islanders',
  NYR: 'Rangers',
  OTT: 'Sénateurs',
  PHI: 'Flyers',
  PIT: 'Penguins',
  SEA: 'Kraken',
  SJS: 'Sharks',
  STL: 'Blues',
  TBL: 'Lightning',
  TOR: 'Maple Leafs',
  UTA: 'Mammoth',
  VAN: 'Canucks',
  VGK: 'Golden Knights',
  WSH: 'Capitals',
  WPG: 'Jets',
};
const nhlName = (abbrev: string) => NHL_NAMES[abbrev] ?? abbrev;

/** Logo officiel de la LNH (version pour fond sombre) + nom court de l’équipe */
function Team({ abbrev, className = '' }: { abbrev: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 leading-none ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://assets.nhle.com/logos/nhl/svg/${abbrev}_dark.svg`}
        alt=""
        width={36}
        height={36}
        loading="lazy"
        className="h-8 w-8 shrink-0 object-contain sm:h-9 sm:w-9"
      />
      {nhlName(abbrev)}
    </span>
  );
}

function LiveGameItem({ g }: { g: NhlLive }) {
  const awayLead = g.awayScore > g.homeScore;
  const homeLead = g.homeScore > g.awayScore;
  return (
    <span className="flex items-center gap-3 whitespace-nowrap leading-none tabular-nums">
      <Team abbrev={g.away} className={awayLead ? 'font-bold text-white' : 'text-blue-100/90'} />
      <span className="text-xl font-bold text-white sm:text-2xl">
        {g.awayScore}–{g.homeScore}
      </span>
      <Team abbrev={g.home} className={homeLead ? 'font-bold text-white' : 'text-blue-100/90'} />
      {g.status && (
        <span className="rounded-full bg-red-500/20 px-2.5 py-1 text-sm font-semibold text-red-300">{g.status}</span>
      )}
    </span>
  );
}

function FinalGameItem({ r }: { r: NhlResult }) {
  const awayWon = r.awayScore > r.homeScore;
  return (
    <span className="flex items-center gap-3 whitespace-nowrap leading-none tabular-nums">
      <Team abbrev={r.away} className={awayWon ? 'font-bold text-white' : 'text-blue-200/70'} />
      <span className="text-xl font-bold sm:text-2xl">
        {r.awayScore}–{r.homeScore}
      </span>
      <Team abbrev={r.home} className={awayWon ? 'text-blue-200/70' : 'font-bold text-white'} />
      {r.suffix && <span className="text-sm text-blue-200/60">({r.suffix})</span>}
    </span>
  );
}


/**
 * Bandeaux LNH (en direct + résultats 24 h).
 * Interroge /api/nhl (API de la LNH, sans cache) :
 * toutes les 15 s pendant un match, toutes les 60 s sinon, onglet visible seulement.
 */
export default function NhlTicker({ initial }: { initial: NhlSummary | null }) {
  const [nhl, setNhl] = useState<NhlSummary | null>(initial);
  const hasLive = !!nhl && nhl.live > 0;

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    const load = async () => {
      try {
        const res = await fetch('/api/nhl?summary=1', { cache: 'no-store' });
        if (res.ok) {
          const data: NhlSummary | null = await res.json();
          // on ignore toute réponse qui n'a pas la forme attendue (évite un plantage de la page)
          if (!stopped && data && Array.isArray(data.liveGames) && Array.isArray(data.results)) setNhl(data);
        }
      } catch {
        /* on garde les dernières données affichées */
      }
    };

    const schedule = () => {
      if (stopped) return;
      timer = setTimeout(async () => {
        if (document.visibilityState === 'visible') await load();
        schedule();
      }, hasLive ? 15000 : 60000);
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') load();
    };

    load(); // données fraîches dès l'affichage de la page
    schedule();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      stopped = true;
      if (timer) clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [hasLive]);

  return (
    <>
  {/* Ligne 1 : matchs LNH en direct */}
    {nhl && nhl.liveGames.length > 0 && (
      <a
        href="/nhl"
        aria-label={`LNH : ${nhl.live} match${nhl.live > 1 ? 's' : ''} en direct`}
        className="relative z-10 flex items-stretch overflow-hidden border-b border-white/15 text-lg text-blue-50 backdrop-blur transition sm:text-xl bg-[#1a1030]/85 hover:bg-[#241448]/90"
      >
        <span className="relative z-10 flex shrink-0 items-center gap-2 border-r border-white/10 px-4 py-2.5 text-sm font-bold uppercase tracking-wider sm:px-6 sm:text-base bg-[#1a1030] text-red-300">
          <span className="relative flex h-2.5 w-2.5">
            <span className="tici-ping absolute inline-flex h-full w-full rounded-full bg-red-500" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
          </span>
          <span>En direct</span>
          <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-xs tabular-nums text-red-200">{nhl.live}</span>
        </span>
        {nhl.liveGames.length <= 2 ? (
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-10 gap-y-2 px-5 py-2.5 sm:px-8">
            {nhl.liveGames.map((g) => (
              <LiveGameItem key={g.id} g={g} />
            ))}
          </div>
        ) : (
        <div className="tici-fade min-w-0 flex-1 overflow-hidden py-2.5">
          <div className="tici-marquee" style={{ animationDuration: `${Math.max(25, nhl.liveGames.length * 10)}s` }}>
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="flex min-w-[100vw] shrink-0 items-center justify-around gap-10 pl-10"
                aria-hidden={dup === 1}
              >
                {nhl.liveGames.map((g) => (
                  <LiveGameItem key={`${dup}-live-${g.id}`} g={g} />
                ))}
              </div>
            ))}
          </div>
        </div>
        )}
      </a>
    )}

    {/* Ligne 2 : résultats des dernières 24 h */}
    {nhl && nhl.results.length > 0 && (
      <a
        href="/nhl"
        aria-label="Résultats de la LNH des dernières 24 heures"
        className="relative z-10 flex items-stretch overflow-hidden border-b border-white/15 text-lg text-blue-50 backdrop-blur transition sm:text-xl bg-[#0a2a66]/80 hover:bg-[#0d3380]/80"
      >
        <span className="relative z-10 flex shrink-0 items-center gap-2 border-r border-white/10 px-4 py-2.5 text-sm font-bold uppercase tracking-wider sm:px-6 sm:text-base bg-[#0a2a66]" style={{ color: ACCENT }}>
          LNH · 24 h
        </span>
        {nhl.results.length <= 3 ? (
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-10 gap-y-2 px-5 py-2.5 sm:px-8">
            {nhl.results.map((r) => (
              <FinalGameItem key={r.id} r={r} />
            ))}
          </div>
        ) : (
        <div className="tici-fade min-w-0 flex-1 overflow-hidden py-2.5">
          <div className="tici-marquee" style={{ animationDuration: `${Math.max(30, nhl.results.length * 6)}s` }}>
            {[0, 1].map((dup) => (
              <div
                key={dup}
                className="flex min-w-[100vw] shrink-0 items-center justify-around gap-10 pl-10"
                aria-hidden={dup === 1}
              >
                {nhl.results.map((r) => (
                  <FinalGameItem key={`${dup}-${r.id}`} r={r} />
                ))}
              </div>
            ))}
          </div>
        </div>
        )}
      </a>
    )}
    </>
  );
}
