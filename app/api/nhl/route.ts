// app/api/nhl/route.ts
import { getNhlSummary } from '../../lib/nhl';

export const runtime = 'edge';
export const dynamic = 'force-dynamic';

/** Scores LNH en temps réel : appel direct à l'API de la LNH, sans cache. */
export async function GET() {
  const data = await getNhlSummary(true);
  return Response.json(data, {
    headers: { 'Cache-Control': 'no-store, max-age=0' },
  });
}
