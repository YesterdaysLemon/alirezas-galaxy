import { serializeWorlds, siteIdentity } from '@/data/site';
import { webring } from '@/data/webring';

export function GET() {
  return Response.json(
    {
      name: siteIdentity.name,
      owner: siteIdentity.owner,
      canonicalUrl: siteIdentity.origin,
      button88x31: `${siteIdentity.origin}/button-88x31.gif`,
      worlds: serializeWorlds(),
      webring,
    },
    {
      headers: {
        'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
      },
    },
  );
}
