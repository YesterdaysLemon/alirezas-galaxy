import { badges, galleryPath } from '@/data/badges';
import { serializeWorlds, siteIdentity } from '@/data/site';
import { webring } from '@/data/webring';

export function GET() {
  return Response.json(
    {
      name: siteIdentity.name,
      owner: siteIdentity.owner,
      canonicalUrl: siteIdentity.origin,
      button88x31: `${siteIdentity.origin}/88x31.gif`,
      badgeGallery: siteIdentity.origin + galleryPath,
      badges: badges.map(({ id, name, width, height, gif, png }) => ({
        id, name, width, height,
        gif: siteIdentity.origin + gif,
        png: siteIdentity.origin + png,
      })),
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
