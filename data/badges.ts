export const galleryPath = '/misc';

export type Badge = {
  id: string;
  name: string;
  keywords: string;
  width: number;
  height: number;
  gif: string;
  png: string;
};

function badge(id: string, name: string, keywords: string, width = 88, height = 31): Badge {
  const path = id === 'galaxy' ? '/88x31' : `/badges/${id}`;
  return {
    id, name, keywords, width, height,
    gif: id === 'classic' ? '/button-88x31.gif' : path + '.gif',
    png: path + '.png',
  };
}

export const badges = [
  badge('galaxy', 'Galaxy', 'purple spiral home'),
  badge('tide', 'High tide', 'blue green planet moon ocean'),
  badge('eclipse', 'Eclipse', 'orange black hole'),
  badge('bonsai', 'Proof bonsai', 'green tree island'),
  badge('dawn', 'Daybreak', 'pink dawn sunset sunrise mountains'),
  badge('classic', 'Classic', 'gold stars original retro'),
  badge('pillar', 'Pillar', 'purple galaxy vertical tall portrait', 31, 88),
  badge('core', 'Core', 'purple galaxy small square icon', 32, 32),
  badge('orbit', 'Orbit', 'purple planet rings wide banner', 200, 40),
];

export function matchesBadge(item: Badge, query: string) {
  const haystack = `${item.name} ${item.keywords} ${item.width}x${item.height}`.toLowerCase();
  return query.toLowerCase().trim().replace(/\s*×\s*/g, 'x').split(/\s+/)
    .every((term) => haystack.includes(term));
}

export function badgeEmbed(origin: string, item: Badge, animated: boolean) {
  const image = `<img src="${origin}${animated ? item.gif : item.png}" width="${item.width}" height="${item.height}" alt="Alireza’s Galaxy" style="image-rendering:pixelated">`;
  const content = animated
    ? `<picture><source media="(prefers-reduced-motion: reduce)" srcset="${origin}${item.png}">${image}</picture>`
    : image;
  return `<a href="${origin}/">${content}</a>`;
}
