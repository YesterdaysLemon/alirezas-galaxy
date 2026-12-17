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
    const gif = readFileSync('public' + badge.gif);
    const png = readFileSync('public' + badge.png);
    expect(gif.toString('ascii', 0, 3)).toBe('GIF');
    expect(png.toString('ascii', 1, 4)).toBe('PNG');
    expect([gif.readUInt16LE(6), gif.readUInt16LE(8)]).toEqual([badge.width, badge.height]);
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([badge.width, badge.height]);
    const html = badgeEmbed(siteIdentity.origin, badge, true);
    expect(html).toContain('prefers-reduced-motion: reduce');
    expect(html).toContain(siteIdentity.origin + badge.png);
    expect(html).toContain(siteIdentity.origin + badge.gif);
    expect(badgeEmbed(siteIdentity.origin, badge, false)).not.toContain('.gif');
  });
});
