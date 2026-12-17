import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { badgeEmbed, badges, matchesBadge } from '@/data/badges';
import { siteIdentity } from '@/data/site';
import { GET } from '@/app/sites.json/route';

describe('public web badges', () => {
  it('advertises the picker and the primary animation', async () => {
    const data = await GET().json() as { button88x31: string; badges: unknown[] };
    expect(data.button88x31).toBe(siteIdentity.origin + badges[0].gif);
    expect(data.badges).toHaveLength(badges.length);
    expect(new Set(badges.map(({ id }) => id)).size).toBe(badges.length);
    expect(badges.filter((b) => matchesBadge(b, 'vertical 31 × 88'))).toHaveLength(1);
  });

  it.each(badges)('ships both $name images at the advertised size', (badge) => {
    const gif = readFileSync('public' + badge.gif, 'latin1');
    const png = readFileSync('public' + badge.png, 'latin1');
    expect(gif.slice(0, 3)).toBe('GIF');
    expect(png.slice(1, 4)).toBe('PNG');
    const gifData = new DataView(Uint8Array.from(gif.slice(6, 10), c => c.charCodeAt(0)).buffer);
    const pngData = new DataView(Uint8Array.from(png.slice(16, 24), c => c.charCodeAt(0)).buffer);
    expect([gifData.getUint16(0, true), gifData.getUint16(2, true)]).toEqual([badge.width, badge.height]);
    expect([pngData.getUint32(0), pngData.getUint32(4)]).toEqual([badge.width, badge.height]);
    const html = badgeEmbed(siteIdentity.origin, badge, true);
    expect(html).toContain('prefers-reduced-motion: reduce');
    expect(html).toContain(siteIdentity.origin + badge.png);
    expect(html).toContain(siteIdentity.origin + badge.gif);
    expect(badgeEmbed(siteIdentity.origin, badge, false)).not.toContain('.gif');
  });
});
