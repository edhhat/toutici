// app/page.tsx
import VisitorCounter from '@/components/VisitorCounter';
import HomeSearch from './components/HomeSearch';
import HeroPhotos, { type HeroPhoto } from './components/HeroPhotos';
import type { NewsItem } from './components/WorldLive';

export const runtime = 'edge';

export const metadata = {
  title: 'ToutIci · Météo, carte du Québec, actualités et LNH en direct',
  description:
    'Tout ici, tout de suite. Météo des villes du Québec et du Canada, carte météo du Québec, LNH en direct et actualités du Québec et du monde.',
};

const ACCENT = '#8fd0ff';

/* ---------- Logo ---------- */
function ToutIciLogo() {
  return (
    <svg
      viewBox="-8 -22 268 118"
      role="img"
      aria-label="ToutIci"
      className="h-auto w-32 text-white sm:w-44 lg:w-52"
    >
      <g fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 6V44Q10 60 26 60" />
        <path d="M-2 22H24" />
        <circle cx="54" cy="40" r="20" />
        <path d="M84 20V40A20 20 0 0 0 124 40V20M124 38V60" />
        <path d="M144 6V44Q144 60 160 60" />
        <path d="M132 22H158" />
        <path d="M229.3 27.1A20 20 0 1 0 229.3 52.9" />
        <path d="M178 20V60" />
        <path d="M250 20V60" />
      </g>
      <g stroke="#ffb400" strokeWidth="2.6" strokeLinecap="round">
        <line x1="188.0" y1="-4.0" x2="192.5" y2="-4.0" />
        <line x1="185.1" y1="3.1" x2="188.3" y2="6.3" />
        <line x1="178.0" y1="6.0" x2="178.0" y2="10.5" />
        <line x1="170.9" y1="3.1" x2="167.7" y2="6.3" />
        <line x1="168.0" y1="-4.0" x2="163.5" y2="-4.0" />
        <line x1="170.9" y1="-11.1" x2="167.7" y2="-14.3" />
        <line x1="178.0" y1="-14.0" x2="178.0" y2="-18.5" />
        <line x1="185.1" y1="-11.1" x2="188.3" y2="-14.3" />
      </g>
      {/* Slogan en arc (sourire) sous le logo */}
      <defs>
        <path id="tici-slogan-arc" d="M6 79Q126 101 246 79" />
      </defs>
      <text
        fill="#8fd0ff"
        fontSize="14.5"
        fontWeight="600"
        letterSpacing="1.2"
        textAnchor="middle"
        style={{ fontFamily: 'inherit' }}
      >
        <textPath href="#tici-slogan-arc" startOffset="50%">
          Tout ici, tout de suite.
        </textPath>
      </text>
      <circle cx="178" cy="-4" r="7.5" fill="#ffc21a" />
      <path
        fill="#ff5a4d"
        fillRule="evenodd"
        d="M250 10L244.7 1.4A7 7 0 1 1 255.3 1.4ZM247.5 -3a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0Z"
      />
    </svg>
  );
}

/** Emoji météo à partir du code d’icône OpenWeather (lisible sur fond sombre, contrairement à l’icône de nuit claire) */
function weatherEmoji(icon: string): string {
  const night = icon.endsWith('n');
  switch (icon.slice(0, 2)) {
    case '01': return night ? '🌙' : '☀️';
    case '02': return night ? '☁️' : '🌤️';
    case '03':
    case '04': return '☁️';
    case '09': return '🌧️';
    case '10': return night ? '🌧️' : '🌦️';
    case '11': return '⛈️';
    case '13': return '❄️';
    case '50': return '🌫️';
    default: return '☁️';
  }
}

/* ---------- Données : météo des villes du Québec ---------- */
const HOME_CITIES = [
  { name: 'Montréal', q: 'Montréal,CA', lat: 45.5, lon: -73.57 },
  { name: 'Québec', q: 'Québec,CA', lat: 46.81, lon: -71.21 },
  { name: 'Gatineau', q: 'Gatineau,CA', lat: 45.48, lon: -75.7 },
  { name: 'Sherbrooke', q: 'Sherbrooke,CA', lat: 45.4, lon: -71.89 },
  { name: 'Saguenay', q: 'Saguenay,CA', lat: 48.43, lon: -71.07 },
  { name: 'Trois-Rivières', q: 'Trois-Rivières,CA', lat: 46.35, lon: -72.55 },
  { name: 'Laval', q: 'Laval,CA', lat: 45.61, lon: -73.71 },
  { name: 'Longueuil', q: 'Longueuil,CA', lat: 45.53, lon: -73.52 },
];

/** Villes affichées sous Montréal dans la tuile météo, par ordre de population (recensement 2021) */
const TILE_CITIES = [
  { name: 'Montréal', q: 'Montréal,CA', lat: 45.5, lon: -73.57 },
  { name: 'Québec', q: 'Québec,CA', lat: 46.81, lon: -71.21 },
  { name: 'Laval', q: 'Laval,CA', lat: 45.61, lon: -73.71 },
  { name: 'Gatineau', q: 'Gatineau,CA', lat: 45.48, lon: -75.7 },
  { name: 'Longueuil', q: 'Longueuil,CA', lat: 45.53, lon: -73.52 },
  { name: 'Sherbrooke', q: 'Sherbrooke,CA', lat: 45.4, lon: -71.89 },
  { name: 'Lévis', q: 'Lévis,CA', lat: 46.8, lon: -71.18 },
  { name: 'Saguenay', q: 'Saguenay,CA', lat: 48.43, lon: -71.07 },
];

/** Points décoratifs supplémentaires pour dessiner le Québec sur la carte */
const MAP_EXTRA_DOTS: [number, number][] = [
  [62.2, -75.64], [61.6, -71.95], [60.02, -70.03], [58.45, -78.1], [58.1, -68.4],
  [55.28, -77.77], [54.8, -66.82], [51.42, -57.12], [50.23, -63.6], [50.2, -66.38],
  [49.22, -68.15], [48.85, -67.53], [48.83, -64.48], [50.42, -73.87], [49.75, -77.63],
  [48.1, -77.78], [48.24, -79.02], [48.45, -68.52],
];

interface CityNow {
  name: string;
  lat: number;
  lon: number;
  temp: number;
  feels: number;
  icon: string;
  description: string;
  tomorrow?: { min: number; max: number; icon: string } | null;
}

/** Prévision de demain (min / max / icône de jour) via l'API 5 jours d'OpenWeather */
async function getTomorrow(
  q: string,
  apiKey: string
): Promise<{ min: number; max: number; icon: string } | null> {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(q)}&units=metric&lang=fr&appid=${apiKey}`,
      { next: { revalidate: 1800 } }
    );
    if (!res.ok) return null;
    /* eslint-disable @typescript-eslint/no-explicit-any */
    const d: any = await res.json();
    const tz = Number(d.city?.timezone ?? 0) * 1000;
    const localDay = (ms: number) => new Date(ms + tz).toISOString().slice(0, 10);
    const target = localDay(Date.now() + 86_400_000);
    const entries: any[] = (d.list ?? []).filter((e: any) => localDay(e.dt * 1000) === target);
    if (entries.length === 0) return null;
    const hourOf = (e: any) => new Date(e.dt * 1000 + tz).getUTCHours();
    const mid = [...entries].sort((a, b) => Math.abs(hourOf(a) - 13) - Math.abs(hourOf(b) - 13))[0];
    return {
      min: Math.round(Math.min(...entries.map((e) => e.main.temp_min))),
      max: Math.round(Math.max(...entries.map((e) => e.main.temp_max))),
      icon: String(mid.weather?.[0]?.icon ?? '01d').replace('n', 'd'),
    };
    /* eslint-enable @typescript-eslint/no-explicit-any */
  } catch {
    return null;
  }
}

async function getCitiesNow(
  apiKey: string | undefined,
  list: { name: string; q: string; lat: number; lon: number }[] = HOME_CITIES,
  withTomorrow = false
): Promise<CityNow[]> {
  if (!apiKey) return [];

  const results = await Promise.all(
    list.map(async (c): Promise<CityNow | null> => {
      try {
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(c.q)}&units=metric&lang=fr&appid=${apiKey}`,
          { next: { revalidate: 600 } }
        );
        if (!res.ok) return null;
        const d = await res.json();
        const tomorrow = withTomorrow ? await getTomorrow(c.q, apiKey) : undefined;
        return {
          name: c.name,
          lat: c.lat,
          lon: c.lon,
          temp: Math.round(d.main.temp),
          feels: Math.round(d.main.feels_like),
          icon: d.weather?.[0]?.icon ?? '01d',
          description: d.weather?.[0]?.description ?? '',
          tomorrow,
        };
      } catch {
        return null;
      }
    })
  );

  return results.filter((r): r is CityNow => r !== null);
}

/* ---------- Données : LNH du jour ---------- */
interface NhlRow {
  id: number;
  away: string;
  home: string;
  awayScore: number | null;
  homeScore: number | null;
  status: string;
  live: boolean;
}

interface NhlResult {
  id: number;
  away: string;
  home: string;
  awayScore: number;
  homeScore: number;
  /** '', 'Prol.' ou 'TB' */
  suffix: string;
}

interface NhlLive {
  id: number;
  away: string;
  home: string;
  awayScore: number;
  homeScore: number;
  /** Ex. « 2e 12:34 » ou « Entracte » */
  status: string;
}

interface NhlSummary {
  total: number;
  live: number;
  rows: NhlRow[];
  /** Matchs en cours, affichés en premier dans le bandeau LNH */
  liveGames: NhlLive[];
  results: NhlResult[];
}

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

function periodShort(n: number | null, type: string): string {
  if (type === 'OT') return 'Prol.';
  if (type === 'SO') return 'TB';
  if (n === 1) return '1re';
  return n ? `${n}e` : '';
}

async function getNhlSummary(): Promise<NhlSummary | null> {
  try {
    const res = await fetch('https://api-web.nhle.com/v1/score/now', {
      next: { revalidate: 30 },
    });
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

/* ---------- Plan B : « Image du jour » de Wikimedia Commons ---------- */
async function getWikimediaPhotos(): Promise<HeroPhoto[]> {
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - i * 86_400_000);
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    return `${d.getUTCFullYear()}/${mm}/${dd}`;
  });

  const results = await Promise.all(
    days.map(async (day): Promise<HeroPhoto | null> => {
      try {
        const res = await fetch(`https://fr.wikipedia.org/api/rest_v1/feed/featured/${day}`, {
          headers: { 'User-Agent': 'ToutIci/1.0 (https://toutici.ca)', Accept: 'application/json' },
          next: { revalidate: 3600 },
        });
        if (!res.ok) return null;
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const json: any = await res.json();
        const img = json.image;
        if (!img) return null;

        // Seulement de vraies photos paysage (pas de vidéos, de cartes SVG ni de portraits)
        const full = img.image;
        if (!full?.source || !/\.(jpe?g|png|webp)$/i.test(full.source)) return null;
        if (typeof full.width === 'number' && typeof full.height === 'number' && full.width < full.height) {
          return null;
        }

        let src: string | undefined = img.thumbnail?.source;
        if (!src) return null;
        if (typeof full.width === 'number' && full.width >= 1280) {
          src = src.replace(/\/\d+px-([^/]+)$/, '/1280px-$1');
        }

        const credit: string = String(img.artist?.text ?? img.credit?.text ?? 'Wikimedia Commons')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 60);

        return {
          src,
          alt: String(img.description?.text ?? img.title ?? '').slice(0, 160),
          credit: credit || 'Wikimedia Commons',
          license: String(img.license?.type ?? ''),
          source: 'Wikimedia Commons',
          page:
            img.file_page ??
            `https://commons.wikimedia.org/wiki/${encodeURIComponent(String(img.title ?? ''))}`,
        };
        /* eslint-enable @typescript-eslint/no-explicit-any */
      } catch {
        return null;
      }
    })
  );

  const seen = new Set<string>();
  return results.filter((r): r is HeroPhoto => {
    if (!r || seen.has(r.src)) return false;
    seen.add(r.src);
    return true;
  });
}

/* ---------- Photos précises (Québec, hiver, hockey…) : recherche sur Wikimedia Commons, sans clé ---------- */
const COMMONS_QUERIES = [
  'Quebec City',
  'Montreal skyline',
  'Quebec winter snow',
  'ice hockey',
  'Quebec autumn',
];

const stripHtml = (s: string) =>
  s
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, '’')
    .replace(/\s+/g, ' ')
    .trim();

async function getCommonsPhotos(): Promise<HeroPhoto[]> {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const lists: HeroPhoto[][] = await Promise.all(
    COMMONS_QUERIES.map(async (q): Promise<HeroPhoto[]> => {
      try {
        const params = new URLSearchParams({
          action: 'query',
          format: 'json',
          generator: 'search',
          gsrsearch: `${q} filetype:bitmap`,
          gsrnamespace: '6',
          gsrlimit: '20',
          prop: 'imageinfo',
          iiprop: 'url|size|mime|extmetadata',
          iiurlwidth: '1280',
          iiextmetadatafilter: 'Artist|LicenseShortName|ObjectName',
        });
        const res = await fetch(`https://commons.wikimedia.org/w/api.php?${params}`, {
          headers: { 'User-Agent': 'ToutIci/1.0 (https://toutici.ca)', Accept: 'application/json' },
          next: { revalidate: 3600 },
        });
        if (!res.ok) return [];
        const json: any = await res.json();
        const pages: any[] = Object.values(json?.query?.pages ?? {});
        pages.sort((a, b) => (a.index ?? 0) - (b.index ?? 0));

        const out: HeroPhoto[] = [];
        for (const pg of pages) {
          const info = pg.imageinfo?.[0];
          if (!info?.thumburl) continue;
          // Seulement de vraies photos JPEG en paysage et de bonne taille
          if (info.mime !== 'image/jpeg') continue;
          if (typeof info.width !== 'number' || typeof info.height !== 'number') continue;
          const ratio = info.width / info.height;
          if (info.width < 1600 || ratio < 1.3 || ratio > 2.4) continue;

          const meta = info.extmetadata ?? {};
          const artist = stripHtml(String(meta.Artist?.value ?? '')).slice(0, 60);
          out.push({
            src: String(info.thumburl),
            alt: stripHtml(String(meta.ObjectName?.value ?? pg.title ?? '')).slice(0, 160),
            credit: artist || 'Wikimedia Commons',
            license: stripHtml(String(meta.LicenseShortName?.value ?? '')).slice(0, 30),
            source: 'Wikimedia Commons',
            page: String(info.descriptionurl ?? 'https://commons.wikimedia.org'),
          });
          if (out.length >= 6) break;
        }
        return out;
      } catch {
        return [];
      }
    })
  );
  /* eslint-enable @typescript-eslint/no-explicit-any */

  // Une photo de chaque recherche à tour de rôle, sans doublon
  const mixed: HeroPhoto[] = [];
  const seen = new Set<string>();
  for (let round = 0; round < 6; round++) {
    for (const list of lists) {
      const ph = list[round];
      if (ph && !seen.has(ph.src)) {
        seen.add(ph.src);
        mixed.push(ph);
      }
    }
  }

  // Le point de départ change chaque jour, pour que la page se renouvelle
  const dayNumber = Math.floor(Date.now() / 86_400_000);
  const offset = mixed.length ? dayNumber % mixed.length : 0;
  return [...mixed.slice(offset), ...mixed.slice(0, offset)].slice(0, 12);
}

async function getHeroPhotos(): Promise<HeroPhoto[]> {
  const photos = await getCommonsPhotos();
  if (photos.length >= 3) return photos;
  return getWikimediaPhotos(); // plan B : image du jour
}

/* ---------- Le monde en direct ---------- */
const WIKI_HEADERS = { 'User-Agent': 'ToutIci/1.0 (https://toutici.ca)', Accept: 'application/json' };

function stripHtmlText(s: string): string {
  return s
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, '’')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:)])/g, '$1')
    .trim();
}

/* Actualités du jour : Portal:Current events de Wikipédia en anglais (texte CC BY-SA 4.0) */
const CURRENT_EVENTS_PORTAL = 'https://en.wikipedia.org/wiki/Portal:Current_events';

/** Texte brut d’un fragment HTML de Wikipédia (entités numériques comprises) */
function currentEventsText(html: string): string {
  return stripHtmlText(
    html
      .replace(/<sup[\s\S]*?<\/sup>/g, '')
      .replace(/<style[\s\S]*?<\/style>/g, '')
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
  ).replace(/\(\s+/g, '(');
}

/** Extrait les éléments de liste « feuilles » (sans sous-liste) du HTML de la page du jour */
function parseCurrentEvents(html: string): NewsItem[] {
  const out: NewsItem[] = [];
  const stack: { start: number; hasChild: boolean }[] = [];
  const re = /<(\/?)(li|ul)\b[^>]*>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const closing = m[1] === '/';
    const tag = m[2];
    if (tag === 'ul' && !closing && stack.length > 0) stack[stack.length - 1].hasChild = true;
    if (tag === 'li' && !closing) stack.push({ start: m.index + m[0].length, hasChild: false });
    if (tag === 'li' && closing) {
      const li = stack.pop();
      if (li && !li.hasChild) {
        const frag = html.slice(li.start, m.index);
        const text = currentEventsText(frag);
        const href = frag.match(/<a\b[^>]*href="(\/wiki\/[^"#?]+)"/)?.[1];
        if (text.length > 40) {
          out.push({ text, url: href ? `https://en.wikipedia.org${href}` : CURRENT_EVENTS_PORTAL });
        }
      }
    }
  }
  return out;
}

/* Traduction en français.
   - Avec GOOGLE_TRANSLATE_API_KEY : API officielle Google Cloud Translation.
   - Sans clé : points d’accès publics (Google Traduction non officiel, puis MyMemory en secours).
   Chaque texte est traduit séparément ; un texte qui échoue reste en anglais. Cache mémoire. */
const translationCache = new Map<string, { at: number; ttl: number; out: string[] }>();

/* eslint-disable @typescript-eslint/no-explicit-any */
async function translateOne(text: string): Promise<string | null> {
  const q = encodeURIComponent(text);
  const attempts: (() => Promise<string | null>)[] = [
    // 1) Google Traduction, point d’accès public
    async () => {
      const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=fr&dt=t&q=${q}`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ToutIci/1.0)' },
        signal: AbortSignal.timeout(3500),
      });
      if (!r.ok) return null;
      const j: any = await r.json();
      return (j?.[0] ?? []).map((seg: any) => String(seg?.[0] ?? '')).join('') || null;
    },
    // 2) Google Traduction, second point d’accès public
    async () => {
      const r = await fetch(
        `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=fr&q=${q}`,
        { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; ToutIci/1.0)' }, signal: AbortSignal.timeout(3500) }
      );
      if (!r.ok) return null;
      const j: any = await r.json();
      const first = Array.isArray(j) ? j[0] : null;
      const t = Array.isArray(first) ? first[0] : first;
      return typeof t === 'string' && t.trim() ? t : null;
    },
    // 3) MyMemory (limité à ~500 octets par requête)
    async () => {
      if (new TextEncoder().encode(text).length > 480) return null;
      const r = await fetch(`https://api.mymemory.translated.net/get?q=${q}&langpair=en|fr`, {
        signal: AbortSignal.timeout(3500),
      });
      if (!r.ok) return null;
      const j: any = await r.json();
      const t = j?.responseData?.translatedText;
      return typeof t === 'string' && t.trim() && !/MYMEMORY WARNING/i.test(t) ? t : null;
    },
  ];
  for (const attempt of attempts) {
    try {
      const out = await attempt();
      if (out) return out;
    } catch {
      /* on passe au service suivant */
    }
  }
  return null;
}

async function translateOfficial(texts: string[], apiKey: string): Promise<(string | null)[]> {
  try {
    const res = await fetch(
      `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ q: texts, source: 'en', target: 'fr', format: 'text' }),
        signal: AbortSignal.timeout(9000),
      }
    );
    if (!res.ok) return texts.map(() => null);
    const j: any = await res.json();
    const tr: any[] = j?.data?.translations ?? [];
    return texts.map((_, i) => {
      const t = tr[i]?.translatedText;
      return typeof t === 'string' && t.trim() ? t : null;
    });
  } catch {
    return texts.map(() => null);
  }
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Renvoie les textes traduits (ou l’original en cas d’échec), ou null si rien n’a pu être traduit */
async function translateToFrench(texts: string[]): Promise<string[] | null> {
  if (texts.length === 0) return null;

  const cacheKey = texts.join('\u0001');
  const hit = translationCache.get(cacheKey);
  if (hit && Date.now() - hit.at < hit.ttl) return hit.out;

  const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  let results: (string | null)[];
  if (apiKey) {
    results = await translateOfficial(texts, apiKey);
  } else {
    results = [];
    for (let i = 0; i < texts.length; i += 4) {
      const batch = await Promise.all(texts.slice(i, i + 4).map(translateOne));
      results.push(...batch);
    }
  }

  const okCount = results.filter((r) => r !== null).length;
  if (okCount === 0) return null;
  const out = results.map((r, i) => r ?? texts[i]);
  translationCache.set(cacheKey, { at: Date.now(), ttl: okCount === texts.length ? 3_600_000 : 180_000, out });
  return out;
}

/* « Topics in the news » (sujets chauds) : modèle {{In the news}} de Wikipédia en anglais */
async function getHotTopics(): Promise<NewsItem[]> {
  try {
    const res = await fetch(
      `https://en.wikipedia.org/w/api.php?action=parse&text=${encodeURIComponent('{{In the news}}')}&contentmodel=wikitext&title=Main_Page&prop=text&format=json&formatversion=2`,
      { headers: WIKI_HEADERS, next: { revalidate: 600 } }
    );
    if (!res.ok) return [];
    /* eslint-disable @typescript-eslint/no-explicit-any */
    const json: any = await res.json();
    /* eslint-enable @typescript-eslint/no-explicit-any */
    return parseCurrentEvents(String(json?.parse?.text ?? ''))
      .map((n) => ({
        ...n,
        // retire les mentions de photo : « (pictured) », « (leader X pictured) »
        text: n.text.replace(/\s*\([^()]*\bpictured\b[^()]*\)/gi, '').replace(/\s+([,.;:])/g, '$1'),
      }))
      .slice(0, 4);
  } catch {
    return [];
  }
}

interface WorldNews {
  /** Sujets chauds, affichés au-dessus */
  hot: NewsItem[];
  items: NewsItem[];
  /** Ex. « 14 h 32 » (ou « 28 nov. à 14 h 32 » si la page n’est pas celle d’aujourd’hui) */
  updatedLabel: string | null;
  /** true si les textes ont été traduits en français */
  translated: boolean;
}

async function getWorldNews(): Promise<WorldNews> {
  const hot = await getHotTopics();
  const tzOpts = { timeZone: 'America/Toronto' } as const;
  for (const back of [0, 1, 2]) {
    try {
      const d = new Date(Date.now() - back * 86_400_000);
      const parts = new Intl.DateTimeFormat('en-US', {
        ...tzOpts,
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).formatToParts(d);
      const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
      const page = `Portal:Current_events/${get('year')}_${get('month')}_${get('day')}`;
      const base = 'https://en.wikipedia.org/w/api.php';

      /* eslint-disable @typescript-eslint/no-explicit-any */
      const [res, revRes] = await Promise.all([
        fetch(`${base}?action=parse&page=${encodeURIComponent(page)}&prop=text&format=json&formatversion=2&redirects=1`, {
          headers: WIKI_HEADERS,
          next: { revalidate: 600 },
        }),
        fetch(
          `${base}?action=query&prop=revisions&rvprop=timestamp&titles=${encodeURIComponent(page)}&format=json&formatversion=2&redirects=1`,
          { headers: WIKI_HEADERS, next: { revalidate: 600 } }
        ),
      ]);
      if (!res.ok) continue;
      const json: any = await res.json();
      const items = parseCurrentEvents(String(json?.parse?.text ?? '')).slice(0, 8);
      if (items.length === 0) continue;

      let updatedLabel: string | null = null;
      try {
        if (revRes.ok) {
          const rj: any = await revRes.json();
          const ts: string | undefined = rj?.query?.pages?.[0]?.revisions?.[0]?.timestamp;
          if (ts) {
            const t = new Date(ts);
            const hm = new Intl.DateTimeFormat('fr-CA', { ...tzOpts, hour: 'numeric', minute: '2-digit' }).format(t);
            const dayKey = (x: Date) => new Intl.DateTimeFormat('en-CA', tzOpts).format(x);
            updatedLabel =
              dayKey(t) === dayKey(new Date())
                ? hm
                : `${new Intl.DateTimeFormat('fr-CA', { ...tzOpts, day: 'numeric', month: 'short' }).format(t)} à ${hm}`;
          }
        }
      } catch {
        /* l’heure est facultative */
      }
      /* eslint-enable @typescript-eslint/no-explicit-any */
      const fr = await translateToFrench([...hot, ...items].map((n) => n.text));
      if (fr) {
        const tr = (list: NewsItem[], offset: number) => list.map((n, i) => ({ ...n, text: fr[offset + i] }));
        return { hot: tr(hot, 0), items: tr(items, hot.length), updatedLabel, translated: true };
      }
      return { hot, items, updatedLabel, translated: false };
    } catch {
      /* on essaie la veille */
    }
  }
  return { hot, items: [], updatedLabel: null, translated: false };
}

/* ---------- Le Québec en direct (RSS Radio-Canada / La Presse) ---------- */
interface QuebecNewsItem {
  title: string;
  url: string;
  image: string | null;
  timeLabel: string | null;
  source: string;
}

function decodeXmlEntities(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, '’')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractRssImage(block: string): string | null {
  const patterns = [
    /<enclosure\b[^>]*url=["']([^"']+)["']/i,
    /<media:(?:content|thumbnail)\b[^>]*url=["']([^"']+)["']/i,
    /<img\b[^>]*src=["']([^"']+)["']/i,
  ];

  for (const re of patterns) {
    const match = block.match(re)?.[1];
    if (match && /^https?:\/\//i.test(match)) {
      return match.replace(/&amp;/g, '&');
    }
  }
  return null;
}

function parseRssItems(xml: string, source: string, limit = 8): QuebecNewsItem[] {
  const items: QuebecNewsItem[] = [];
  const itemRe = /<item\b[^>]*>([\s\S]*?)<\/item>/gi;
  let m: RegExpExecArray | null;

  while ((m = itemRe.exec(xml)) !== null && items.length < limit) {
    const block = m[1];
    const titleRaw = block.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1];
    const linkRaw = block.match(/<link\b[^>]*>([\s\S]*?)<\/link>/i)?.[1];
    const dateRaw = block.match(/<pubDate\b[^>]*>([\s\S]*?)<\/pubDate>/i)?.[1];

    const title = titleRaw ? decodeXmlEntities(titleRaw) : '';
    const url = linkRaw ? decodeXmlEntities(linkRaw) : '';
    if (!title || !url) continue;

    let timeLabel: string | null = null;
    if (dateRaw) {
      const d = new Date(dateRaw.trim());
      if (!Number.isNaN(d.getTime())) {
        timeLabel = new Intl.DateTimeFormat('fr-CA', {
          hour: 'numeric',
          minute: '2-digit',
          timeZone: 'America/Toronto',
        }).format(d);
      }
    }

    items.push({
      title,
      url,
      image: extractRssImage(block),
      timeLabel,
      source,
    });
  }
  return items;
}

async function fetchFeedItems(url: string, source: string, limit: number): Promise<QuebecNewsItem[]> {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'ToutIci/1.0 (https://toutici.ca)' },
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    return parseRssItems(await res.text(), source, limit);
  } catch {
    return [];
  }
}

/** Québec + Canada seulement (pas d’international) */
async function getQuebecNews(): Promise<QuebecNewsItem[]> {
  const [quebec, canada] = await Promise.all([
    fetchFeedItems('https://ici.radio-canada.ca/info/rss/regions/quebec/en-continu', 'Radio-Canada', 12),
    fetchFeedItems('https://ici.radio-canada.ca/info/rss/canada/en-continu', 'Radio-Canada', 12),
  ]);

  let base = quebec;
  if (base.length === 0 && canada.length === 0) {
    base = await fetchFeedItems('https://www.lapresse.ca/actualites/rss', 'La Presse', 12);
  }

  /* On alterne Québec / Canada, sans doublons */
  const seen = new Set<string>();
  const merged: QuebecNewsItem[] = [];
  const max = Math.max(base.length, canada.length);
  for (let k = 0; k < max && merged.length < 8; k++) {
    for (const it of [base[k], canada[k]]) {
      if (!it || seen.has(it.url) || merged.length >= 8) continue;
      seen.add(it.url);
      merged.push(it);
    }
  }
  return merged;
}

/* ---------- Infos internationales (RSS) ---------- */
async function getInternationalNews(): Promise<QuebecNewsItem[]> {
  const feeds = [
    { url: 'https://ici.radio-canada.ca/info/rss/international/en-continu', source: 'Radio-Canada' },
    { url: 'https://www.lemonde.fr/international/rss_full.xml', source: 'Le Monde' },
    { url: 'https://www.france24.com/fr/rss', source: 'France 24' },
  ];

  for (const feed of feeds) {
    try {
      const res = await fetch(feed.url, {
        headers: { 'User-Agent': 'ToutIci/1.0 (https://toutici.ca)' },
        next: { revalidate: 300 },
      });
      if (!res.ok) continue;
      const xml = await res.text();
      const items = parseRssItems(xml, feed.source, 20);
      if (items.length > 0) return items;
    } catch {
      /* passe au flux suivant */
    }
  }
  return [];
}

/* ---------- Style ---------- */
const HOME_CSS = `
@keyframes tici-marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }
@keyframes tici-ping { 0% { transform: scale(1); opacity: .7 } 80%,100% { transform: scale(2.6); opacity: 0 } }
@keyframes tici-pulse { 0%,100% { opacity: 1 } 50% { opacity: .35 } }
.tici-marquee { display: flex; width: max-content; animation: tici-marquee 45s linear infinite }
.tici-marquee:hover { animation-play-state: paused }
.tici-fade { -webkit-mask-image: linear-gradient(to right, transparent 0, #000 28px, #000 calc(100% - 28px), transparent 100%); mask-image: linear-gradient(to right, transparent 0, #000 28px, #000 calc(100% - 28px), transparent 100%) }
.tici-ping { transform-origin: center; transform-box: fill-box; animation: tici-ping 2.4s ease-out infinite }
.tici-pulse { animation: tici-pulse 1.4s ease-in-out infinite }
.tici-noise {
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.5'/></svg>");
}
@media (prefers-reduced-motion: reduce) {
  .tici-marquee, .tici-ping, .tici-pulse { animation: none !important }
}
`;

const tile =
  'relative overflow-hidden rounded-[28px] border border-white/15 bg-[#0b2350]/85 p-6 backdrop-blur-md sm:p-8';
const tileLink = `${tile} group block transition duration-300 hover:border-[#8fd0ff]/70 hover:bg-[#123674]/90`;

function Arrow() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 transition group-hover:translate-x-1"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/* Projection simple lat/lon -> SVG (cadre du Québec) */
const MAP_W = 300;
const MAP_H = 330;
const px = (lon: number) => ((lon + 80) / 24) * MAP_W;
const py = (lat: number) => ((62.5 - lat) / 18.5) * MAP_H;

export default async function HomePage() {
  const apiKey =
    process.env.OPENWEATHER_API_KEY || process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;

  const [cities, tileCities, nhl, photos, newsData, quebecNews, intlNewsAll] = await Promise.all([
    getCitiesNow(apiKey),
    getCitiesNow(apiKey, TILE_CITIES, true),
    getNhlSummary(),
    getHeroPhotos(),
    getWorldNews(),
    getQuebecNews(),
    getInternationalNews(),
  ]);

  const tileList = tileCities;
  const news = newsData.items;

  /* Retire des infos internationales ce qui est déjà dans « Le Québec en direct » */
  const normTitle = (t: string) =>
    t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const seenUrls = new Set(quebecNews.map((n) => n.url.split('?')[0]));
  const seenTitles = new Set(quebecNews.map((n) => normTitle(n.title)));
  const intlNews = intlNewsAll
    .filter((n) => {
      const u = n.url.split('?')[0];
      const t = normTitle(n.title);
      if (seenUrls.has(u) || seenTitles.has(t)) return false;
      seenUrls.add(u);
      seenTitles.add(t);
      return true;
    })
    .slice(0, 8);

  const now = new Date();
  const dateLong = new Intl.DateTimeFormat('fr-CA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'America/Toronto',
  }).format(now);
  const dateLabel = dateLong.charAt(0).toUpperCase() + dateLong.slice(1);

  const fmtTemp = (n: number) => `${n}°`;

  return (
    <main className="relative min-h-screen bg-[#06173a] text-white">
      <style>{HOME_CSS}</style>

      {/* Photo en arrière-plan de toute la page */}
      <div className="fixed inset-0 z-0 overflow-hidden">
        <HeroPhotos photos={photos} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0a2a66]/50 via-[#06173a]/75 to-[#041030]/92"
        />
      </div>

      {/* Grain */}
      <div
        aria-hidden="true"
        className="tici-noise pointer-events-none fixed inset-0 z-0 opacity-[0.06] mix-blend-overlay"
      />

      {/* Bandeau défilant */}
      {cities.length > 0 && (
        <div
          className="relative z-10 overflow-hidden border-b border-white/15 bg-[#041030]/80 py-3 text-sm text-blue-100 sm:text-base"
          aria-label="Températures actuelles au Québec"
        >
          <div className="tici-fade overflow-hidden">
          <div className="tici-marquee">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex min-w-[100vw] shrink-0 items-center justify-around gap-10 pl-10" aria-hidden={dup === 1}>
                {cities.map((c) => (
                  <a
                    key={`${dup}-${c.name}`}
                    href={`/meteo/${encodeURIComponent(c.name)}`}
                    className="inline-flex items-center gap-2 whitespace-nowrap hover:text-white"
                  >
                    <span className="text-blue-200/60">{c.name}</span>
                    <span role="img" aria-label={c.description} className="text-2xl leading-none">
                      {weatherEmoji(c.icon)}
                    </span>
                    <span className="font-semibold tabular-nums" style={{ color: ACCENT }}>
                      {fmtTemp(c.temp)}
                    </span>
                  </a>
                ))}
              </div>
            ))}
          </div>
          </div>
        </div>
      )}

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

      {/* En-tête à deux niveaux, inspiré des grands journaux */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#041030]/90 backdrop-blur-md">
        {/* Niveau 1 : raccourcis, logo centré, date + bouton */}
        <div className="mx-auto grid w-full max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-1 sm:gap-3">
            <a
              href="/quebec"
              className="flex flex-col items-center gap-1 rounded-xl px-2 py-1 text-xs font-medium text-blue-100 transition hover:text-white sm:px-3 sm:text-sm"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2ZM9 4v14M15 6v14" />
              </svg>
              Carte
            </a>
            <a
              href="/nhl"
              className="relative flex flex-col items-center gap-1 rounded-xl px-2 py-1 text-xs font-medium text-blue-100 transition hover:text-white sm:px-3 sm:text-sm"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <ellipse cx="12" cy="8" rx="8" ry="3" />
                <path d="M4 8v5c0 1.7 3.6 3 8 3s8-1.3 8-3V8" />
              </svg>
              LNH
              {nhl && nhl.live > 0 && (
                <span className="tici-pulse absolute right-1 top-0 h-2 w-2 rounded-full bg-red-500" />
              )}
            </a>
          </div>

          <a href="/" aria-label="ToutIci, accueil" className="justify-self-center">
            <ToutIciLogo />
          </a>

          <div className="flex items-center justify-end gap-3">
            <span className="hidden text-sm font-medium text-blue-100 md:inline">{dateLabel}</span>
            <a
              href="/quebec"
              className="rounded-md bg-[#ffc21a] px-3 py-2 text-sm font-bold text-[#041030] transition hover:bg-[#ffd04d] sm:px-5 sm:text-base"
            >
              Météo
            </a>
          </div>
        </div>

        {/* Niveau 2 : recherche + rubriques défilantes, onglet actif souligné */}
        <div className="border-t border-white/10">
          <nav
            aria-label="Navigation principale"
            className="mx-auto flex w-full max-w-7xl items-stretch gap-1 px-4 sm:px-6"
          >
            <a
              href="#recherche"
              aria-label="Rechercher une ville"
              className="flex shrink-0 items-center gap-2 border-r border-white/10 py-3 pr-4 text-blue-100 transition hover:text-white"
            >
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <span className="hidden text-base font-semibold sm:inline">Recherche</span>
            </a>
            <ul className="flex min-w-0 flex-1 items-stretch gap-5 overflow-x-auto pl-3 text-[15px] font-semibold tracking-tight [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-7 sm:text-base">
              {[
                { href: '/', label: 'Accueil', active: true },
                { href: '#quebec-direct', label: 'Le Québec en direct' },
                { href: '#international', label: 'International' },
                { href: '#monde-direct', label: 'Le monde en direct' },
                { href: '#villes', label: 'Villes' },
                { href: '/quebec', label: 'Météo Québec' },
                { href: '/nhl', label: 'LNH' },
              ].map((l) => (
                <li key={l.label} className="shrink-0">
                  <a
                    href={l.href}
                    aria-current={l.active ? 'page' : undefined}
                    className={`relative flex h-full items-center whitespace-nowrap py-3 transition hover:text-white ${
                      l.active ? 'text-white' : 'text-blue-100'
                    }`}
                  >
                    {l.label}
                    {l.active && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[3px] rounded-full"
                        style={{ background: ACCENT }}
                      />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-12 pt-5 sm:px-6 sm:pt-6">

        {/* Bandeau titre + recherche, avec les photos */}
        <section id="recherche" className="relative mb-5 scroll-mt-32" aria-label="Recherche">
          {photos.length === 0 && (
            <div
              aria-hidden="true"
              className="absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl"
              style={{ background: `radial-gradient(circle, ${ACCENT}33 0%, transparent 70%)` }}
            />
          )}
          <div className="relative z-10 grid items-end gap-4 lg:grid-cols-2 lg:gap-12">
            <div>
              <span className="inline-block rounded-full border border-white/20 bg-[#041030]/50 px-5 py-2 text-base font-semibold text-blue-50 backdrop-blur sm:text-lg">
                {dateLabel}
              </span>
              {/* Titre masqué visuellement, gardé pour l’accessibilité et le référencement */}
              <h1 className="sr-only">ToutIci : Météo. Hockey. Maintenant.</h1>
            </div>
            <HomeSearch />
          </div>
        </section>

        {/* Grille bento */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Le Québec en direct */}
          {quebecNews.length > 0 && (
            <section id="quebec-direct" className={`${tile} scroll-mt-32 lg:col-span-12`} aria-label="Le Québec en direct">
              <div className="flex items-center gap-3">
                <span className="tici-pulse h-3 w-3 rounded-full bg-red-500" />
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Le Québec en direct
                </h2>
                <span className="ml-auto text-xs text-blue-200/70 sm:text-sm">
                  {quebecNews[0].source}
                </span>
              </div>

              <ul className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
                {quebecNews.map((item, i) => (
                  <li key={item.url + i}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-3 transition hover:border-[#8fd0ff]/50 hover:bg-white/10"
                    >
                      {item.image && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.image}
                          alt=""
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-20 w-28 shrink-0 rounded-xl bg-white/5 object-cover"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        {item.timeLabel && (
                          <span
                            className="mb-1 block text-xs font-semibold tabular-nums"
                            style={{ color: ACCENT }}
                          >
                            {item.timeLabel}
                          </span>
                        )}
                        <span className="line-clamp-3 text-sm font-medium leading-snug transition group-hover:text-[#8fd0ff] sm:text-base">
                          {item.title}
                        </span>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Infos internationales */}
          {intlNews.length > 0 && (
            <section id="international" className={`${tile} scroll-mt-32 lg:col-span-12`} aria-label="Infos internationales">
              <div className="flex items-center gap-3">
                <span className="tici-pulse h-3 w-3 rounded-full bg-red-500" />
                <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Infos internationales
                </h2>
                <span className="ml-auto text-xs text-blue-200/70 sm:text-sm">
                  {intlNews[0].source}
                </span>
              </div>

              <ul className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
                {intlNews.map((item, i) => (
                  <li key={item.url + i}>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/5 p-3 transition hover:border-[#8fd0ff]/50 hover:bg-white/10"
                    >
                      {item.image && (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={item.image}
                          alt=""
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          className="h-20 w-28 shrink-0 rounded-xl bg-white/5 object-cover"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        {item.timeLabel && (
                          <span
                            className="mb-1 block text-xs font-semibold tabular-nums"
                            style={{ color: ACCENT }}
                          >
                            {item.timeLabel}
                          </span>
                        )}
                        <span className="line-clamp-3 text-sm font-medium leading-snug transition group-hover:text-[#8fd0ff] sm:text-base">
                          {item.title}
                        </span>
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Le monde en direct */}
          <section id="monde-direct" className={`${tile} scroll-mt-32 lg:col-span-8`} aria-label="Le monde en direct">
            <div className="flex items-center gap-3">
              <span className="tici-pulse h-3 w-3 rounded-full bg-red-500" />
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Le monde en direct</h2>
              {newsData.updatedLabel && (
                <span className="ml-auto whitespace-nowrap text-xs text-blue-200/70 sm:text-sm">
                  Mis à jour {newsData.updatedLabel.includes('à') ? 'le ' : 'à '}
                  {newsData.updatedLabel}
                </span>
              )}
            </div>
            {newsData.hot.length > 0 && (
              <div className="mt-6 rounded-2xl border border-white/15 bg-white/5 p-4 sm:p-5">
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: ACCENT }}>
                  Sujets chauds
                </span>
                <ul className="mt-3 space-y-3">
                  {newsData.hot.map((n, i) => (
                    <li key={n.url + i}>
                      <a
                        href={n.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex gap-3 text-base font-medium leading-snug transition hover:text-[#8fd0ff] sm:text-lg"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-2 w-2 shrink-0 rounded-full"
                          style={{ background: ACCENT }}
                        />
                        <span lang={newsData.translated ? 'fr' : 'en'}>{n.text}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {news.length > 0 ? (
              <ol className="mt-6 divide-y divide-white/10">
                {news.map((n, i) => (
                  <li key={n.url + i}>
                    <a
                      href={n.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex gap-4 py-3 text-base leading-snug transition hover:text-[#8fd0ff]"
                    >
                      <span className="w-6 shrink-0 text-sm tabular-nums text-blue-200/60">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span lang={newsData.translated ? 'fr' : 'en'}>{n.text}</span>
                    </a>
                  </li>
                ))}
              </ol>
            ) : (
              newsData.hot.length === 0 && <p className="mt-6 text-blue-200/80">Aucune actualité pour le moment.</p>
            )}
            <p className="mt-5 text-xs text-blue-200/60">
              Source :{' '}
              <a
                href="https://en.wikipedia.org/wiki/Portal:Current_events"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white"
              >
                Wikipedia, Portal: Current events
              </a>{' '}
              ({newsData.translated ? 'anglais, traduit automatiquement' : 'anglais'}), texte sous licence{' '}
              <a
                href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white"
              >
                CC BY-SA 4.0
              </a>
              . Chaque ligne mène à l’article.
            </p>
          </section>

          {/* Villes du Québec : même taille pour toutes */}
          {tileList.length > 0 ? (
            <section id="villes" className={`${tile} scroll-mt-32 lg:col-span-4`} aria-label="Météo des grandes villes du Québec">
              <div className="flex items-center justify-between text-xs font-medium text-blue-200/80">
                <span>Maintenant</span>
                <span>Demain</span>
              </div>
              <ul className="mt-2 divide-y divide-white/10">
                {tileList.map((c) => (
                  <li key={c.name}>
                    <a
                      href={`/meteo/${encodeURIComponent(c.name)}`}
                      className="flex items-center gap-2 py-3 transition hover:text-[#8fd0ff]"
                    >
                      <span className="min-w-0 flex-1 truncate text-xl font-semibold">{c.name}</span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`https://openweathermap.org/img/wn/${c.icon}@2x.png`}
                        alt={c.description}
                        width={56}
                        height={56}
                        className="h-14 w-14 shrink-0"
                      />
                      <span className="w-14 text-right text-3xl font-semibold tracking-[-0.04em] tabular-nums">
                        {fmtTemp(c.temp)}
                      </span>
                      <span className="flex w-[84px] shrink-0 items-center justify-end gap-1.5 border-l border-white/10 pl-3">
                        {c.tomorrow ? (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={`https://openweathermap.org/img/wn/${c.tomorrow.icon}.png`}
                              alt=""
                              width={36}
                              height={36}
                              className="h-9 w-9 shrink-0"
                            />
                            <span className="text-sm tabular-nums leading-tight">
                              <span className="block font-semibold text-white">{fmtTemp(c.tomorrow.max)}</span>
                              <span className="block text-blue-200/60">{fmtTemp(c.tomorrow.min)}</span>
                            </span>
                          </>
                        ) : (
                          <span className="text-blue-200/40">–</span>
                        )}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <div className={`${tile} flex items-center lg:col-span-4`}>
              <p className="text-blue-200/80">Cherche une ville pour voir sa météo.</p>
            </div>
          )}

          {/* Carte du Québec */}
          <a href="/quebec" className={`${tileLink} lg:col-span-12`}>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="flex-1">
                <span className="text-sm font-medium text-blue-200/80">Carte météo</span>
                <h2 className="mt-2 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                  Tout le Québec
                  <br />
                  en un coup d’œil.
                </h2>
                <p className="mt-3 max-w-sm text-sm text-blue-200/80">
                  Températures min et max de Montréal jusqu’au Nunavik, pour aujourd’hui et les
                  4 prochains jours.
                </p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold" style={{ color: ACCENT }}>
                  Ouvrir la carte <Arrow />
                </span>
              </div>

              <svg
                viewBox={`0 0 ${MAP_W} ${MAP_H}`}
                className="mx-auto h-56 w-auto shrink-0 sm:h-64"
                role="img"
                aria-label="Carte stylisée du Québec avec les températures de Montréal, Québec et Saguenay"
              >
                {MAP_EXTRA_DOTS.map(([lat, lon]) => (
                  <circle key={`${lat}-${lon}`} cx={px(lon)} cy={py(lat)} r="3" fill="#3b5fa0" />
                ))}
                {HOME_CITIES.filter((c) => !['Laval', 'Longueuil'].includes(c.name)).map((c) => (
                  <circle key={c.name} cx={px(c.lon)} cy={py(c.lat)} r="4" fill="#7fa6e0" />
                ))}
                {cities
                  .filter((c) => ['Montréal', 'Québec', 'Saguenay'].includes(c.name))
                  .map((c) => {
                    const x = px(c.lon);
                    const y = py(c.lat);
                    const left = c.name === 'Montréal';
                    return (
                      <g key={c.name}>
                        <circle cx={x} cy={y} r="5" fill={ACCENT} className="tici-ping" />
                        <circle cx={x} cy={y} r="5" fill={ACCENT} />
                        <text
                          x={left ? x - 11 : x + 11}
                          y={y + 4}
                          textAnchor={left ? 'end' : 'start'}
                          fontSize="13"
                          fontWeight="600"
                          fill="#fafafa"
                        >
                          {c.name} {fmtTemp(c.temp)}
                        </text>
                      </g>
                    );
                  })}
              </svg>
            </div>
          </a>
        </div>

        {/* Pied de page */}
        <div className="mt-12 text-center text-blue-200/60">
          <VisitorCounter />
        </div>

        <footer className="mt-6 border-t border-white/10 pt-6 text-center text-xs leading-relaxed text-blue-200/60">
          <nav
            aria-label="Liens du pied de page"
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-blue-200/80"
          >
            <a href="/" className="hover:text-white">Accueil</a>
            <a href="/quebec" className="hover:text-white">Météo Québec</a>
            <a href="/nhl" className="hover:text-white">LNH</a>
            <a href="/conditions" className="hover:text-white">Conditions d’utilisation</a>
            <a href="/confidentialite" className="hover:text-white">Politique de confidentialité</a>
          </nav>

          <p className="mt-5">
            Données météo :{' '}
            <a href="https://openweathermap.org" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
              OpenWeather
            </a>
            {' · '}Hockey : LNH (site non affilié à la LNH)
            {' · '}Actualités :{' '}
            <a href="https://ici.radio-canada.ca" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
              Radio-Canada
            </a>
            {', '}
            <a href="https://fr.wikipedia.org" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
              Wikipédia
            </a>
            {' · '}Séismes :{' '}
            <a href="https://earthquake.usgs.gov" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
              USGS
            </a>
            {photos.length > 0 && (
              <>
                {' · '}Photos :{' '}
                <a href="https://commons.wikimedia.org" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">
                  Wikimedia Commons
                </a>
              </>
            )}
          </p>
          <p className="mt-3">© {now.getFullYear()} Eddy Huart. Tous droits réservés.</p>
          <p className="mt-1">ToutIci est la propriété d’Eddy Huart.</p>
        </footer>
      </div>
    </main>
  );
}