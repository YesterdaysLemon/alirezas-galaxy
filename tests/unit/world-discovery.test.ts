import { describe, expect, it } from 'vitest';
import {
  candidates,
  reconcile,
  publicUrl,
  probe,
  discoverIcon,
  GRACE_MS,
} from '../../scripts/refresh-worlds.mjs';

const world = {
  id: 'example',
  name: 'Example',
  url: 'https://example.alirezaafshan.com',
  status: 'live',
  description: 'Public app',
  systemId: 'patterns-and-life',
  orbitSlot: 0,
};
const registry = { version: 1, deniedIds: [], projects: [world] };
const day = Date.parse('2026-09-08T00:00:00Z');

describe('daily public world discovery', () => {
  it('requires the exact approved permanent redirect and healthy final HTTPS', async () => {
    for (const status of [301, 308]) {
      const calls: string[] = [];
      const request: typeof fetch = async (url, options) => {
        calls.push(
          typeof url === 'string'
            ? url
            : url instanceof URL
              ? url.href
              : url.url,
        );
        expect(options?.redirect).toBe('manual');
        return calls.length === 1
          ? new Response(null, {
              status,
              headers: { location: 'https://innermanagement.systems/' },
            })
          : new Response('Healthy');
      };
      expect(
        await probe('https://innermanagement.alirezaafshan.com', request),
      ).toBe(true);
      expect(calls).toEqual([
        'https://innermanagement.alirezaafshan.com/',
        'https://innermanagement.systems/',
      ]);
    }
  });

  it('never requests an unapproved or unsafe redirect destination', async () => {
    for (const location of [
      'http://innermanagement.systems/',
      'https://innermanagement.systems.evil.example/',
      'https://user:pass@innermanagement.systems/',
      'https://innermanagement.systems:8443/',
      'https://innermanagement.systems/other',
      'https://innermanagement.systems/?next=internal',
      'https://innermanagement.systems/#other',
      'https://admin.alirezaafshan.com/',
      'https://127.0.0.1/',
      '/loop',
    ]) {
      let calls = 0;
      expect(
        await probe('https://innermanagement.alirezaafshan.com', async () => {
          calls++;
          return new Response(null, { status: 301, headers: { location } });
        }),
      ).toBe(false);
      expect(calls).toBe(1);
    }
  });

  it('fails closed for temporary, missing, repeated or unhealthy redirects', async () => {
    for (const status of [200, 302, 307, 500])
      expect(
        await probe(
          'https://innermanagement.alirezaafshan.com',
          async () =>
            new Response(null, {
              status,
              headers: { location: 'https://innermanagement.systems/' },
            }),
        ),
      ).toBe(false);
    expect(
      await probe(
        'https://innermanagement.alirezaafshan.com',
        async () => new Response(null, { status: 301 }),
      ),
    ).toBe(false);
    for (const status of [301, 404, 500]) {
      let calls = 0;
      expect(
        await probe('https://innermanagement.alirezaafshan.com', async () => {
          calls++;
          return new Response(null, {
            status: calls === 1 ? 301 : status,
            headers: { location: 'https://innermanagement.systems/' },
          });
        }),
      ).toBe(false);
      expect(calls).toBe(2);
    }
    expect(
      await probe(
        'https://example.alirezaafshan.com',
        async () =>
          new Response(null, {
            status: 301,
            headers: { location: 'https://innermanagement.systems/' },
          }),
      ),
    ).toBe(false);
    expect(
      await probe('https://admin.alirezaafshan.com', async () => {
        throw new Error('Must not request a private service');
      }),
    ).toBe(false);
  });

  it('only discovers explicitly public app URLs and preserves registry authority', () => {
    expect(
      candidates(registry, {
        apps: [
          { ...world, name: 'Remote name', systemId: 'frontier', orbitSlot: 9 },
          { id: 'private', url: null },
        ],
        city: {
          routes: [{ id: 'secret', url: 'https://secret.alirezaafshan.com' }],
        },
      }),
    ).toEqual([world]);
    expect(
      candidates({ ...registry, deniedIds: ['example'] }, { apps: [world] }),
    ).toEqual([]);
    const remote = candidates({ ...registry, projects: [] }, { apps: [world] });
    expect(remote[0].systemId).toBeUndefined();
    expect(remote[0].orbitSlot).toBeUndefined();
  });

  it('rejects infrastructure, foreign URLs, redirects disguised as paths, and credentials', () => {
    for (const url of [
      'http://example.alirezaafshan.com',
      'https://admin.alirezaafshan.com',
      'https://mail.alirezaafshan.com',
      'https://foo-staging.alirezaafshan.com',
      'https://example.org',
      'https://user:pass@example.alirezaafshan.com',
      'https://example.alirezaafshan.com/redirect',
      'https://example.alirezaafshan.com:443/?next=internal',
    ])
      expect(publicUrl(url)).toBeNull();
    expect(() =>
      candidates(
        {
          ...registry,
          projects: [{ ...world, url: 'https://admin.alirezaafshan.com' }],
        },
        { apps: [] },
      ),
    ).toThrow();
  });

  it('fails closed on malformed sources and conflicting authored addresses, not catalog size', () => {
    expect(() => candidates(registry, {})).toThrow();
    expect(() =>
      candidates(
        {
          ...registry,
          projects: [
            world,
            { ...world, id: 'other', url: 'https://other.alirezaafshan.com' },
          ],
        },
        { apps: [] },
      ),
    ).toThrow(/address/);
    const discovered = candidates(registry, {
      apps: Array.from({ length: 37 }, (_, index) => ({
        ...world,
        id: `app-${index}`,
        url: `https://app-${index}.alirezaafshan.com`,
      })),
    });
    const healthy = Object.fromEntries(
      discovered.map((project) => [project.id, true]),
    );
    const result = reconcile(discovered, [], {}, healthy, day);
    expect(
      result.worlds
        .map((project) => project.id)
        .sort((a, b) => a.localeCompare(b)),
    ).toEqual(
      discovered
        .map((project) => project.id)
        .sort((a, b) => a.localeCompare(b)),
    );
    expect(
      new Set(
        result.worlds.map(
          (project) => `${project.systemId}/${project.orbitSlot}`,
        ),
      ).size,
    ).toBe(discovered.length);
  });

  it('keeps last-known-good during failure grace and removes after seven days', () => {
    const first = reconcile([world], [world], {}, {}, day);
    expect(first.worlds).toEqual([world]);
    expect(
      reconcile([world], first.worlds, first.state, {}, day + 1000),
    ).toEqual(first);
    expect(
      reconcile([world], first.worlds, first.state, {}, day + GRACE_MS).worlds,
    ).toEqual([]);
    expect(
      reconcile([world], [], first.state, { example: true }, day + GRACE_MS)
        .worlds,
    ).toEqual([world]);
  });

  it('graces source removal but immediately honors explicit denial', () => {
    const first = reconcile([], [world], {}, {}, day);
    expect(first.worlds).toEqual([world]);
    expect(
      reconcile([], first.worlds, first.state, {}, day + GRACE_MS).worlds,
    ).toEqual([]);
    expect(
      reconcile([], first.worlds, first.state, {}, day, ['example']).worlds,
    ).toEqual([]);
  });

  it('seeds a pending world without falsely claiming health and promotes when healthy', () => {
    const pending = { ...world, status: 'preview', showPending: true };
    const first = reconcile([pending], [], {}, {}, day);
    expect(first.worlds[0].status).toBe('preview');
    expect(
      reconcile([pending], first.worlds, first.state, {}, day + GRACE_MS)
        .worlds[0].status,
    ).toBe('preview');
    expect(
      reconcile([pending], first.worlds, first.state, { example: true }, day)
        .worlds[0].status,
    ).toBe('live');
    expect(reconcile([world], [], {}, {}, day).worlds).toEqual([]);
  });

  it('preserves Frontier slots through rename, URL changes, retirement and insertion before existing IDs', () => {
    const remote = (id: string) => ({
      id,
      name: id,
      description: 'Public',
      url: `https://${id}.alirezaafshan.com`,
      status: 'live',
    });
    const initialProjects = [remote('beta'), remote('gamma')];
    const initial = reconcile(
      initialProjects,
      [],
      {},
      { beta: true, gamma: true },
      day,
    );
    const reordered = reconcile(
      [...initialProjects].reverse(),
      [],
      {},
      { beta: true, gamma: true },
      day,
    );
    expect(reordered.state).toEqual(initial.state);
    const betaAddress = {
      systemId: initial.worlds[0].systemId,
      orbitSlot: initial.worlds[0].orbitSlot,
    };
    const failed = reconcile(
      initialProjects,
      initial.worlds,
      initial.state,
      { gamma: true },
      day + 1,
    );
    const retired = reconcile(
      [remote('gamma')],
      failed.worlds,
      failed.state,
      { gamma: true },
      day + 1 + GRACE_MS,
    );
    expect(retired.worlds.map((project) => project.id)).toEqual(['gamma']);
    const empty = reconcile([], [], retired.state, {}, day + 2 * GRACE_MS);
    expect(empty.state.beta).toMatchObject(betaAddress);
    const renamed = {
      ...remote('beta'),
      name: 'Tools and Infrastructure',
      url: 'https://changed.alirezaafshan.com',
    };
    const revived = reconcile(
      [remote('alpha'), renamed, remote('gamma')],
      [],
      empty.state,
      { alpha: true, beta: true, gamma: true },
      day + 3 * GRACE_MS,
    );
    expect(
      revived.worlds.find((project) => project.id === 'beta'),
    ).toMatchObject({ ...betaAddress, name: renamed.name, url: renamed.url });
    expect(
      revived.worlds.find((project) => project.id === 'gamma'),
    ).toMatchObject({
      systemId: initial.worlds[1].systemId,
      orbitSlot: initial.worlds[1].orbitSlot,
    });
    expect(
      revived.worlds.find((project) => project.id === 'alpha')!.orbitSlot,
    ).toBeGreaterThan(
      Math.max(...initial.worlds.map((project) => project.orbitSlot)),
    );
  });

  it('harvests safe same-origin favicons and rejects foreign, active-SVG or HTML icons', async () => {
    const okIcon = await discoverIcon(
      'https://example.alirezaafshan.com',
      async (input) => {
        const href =
          typeof input === 'string'
            ? input
            : input instanceof URL
              ? input.href
              : input.url;
        if (href === 'https://example.alirezaafshan.com/')
          return new Response(
            '<html><head><link rel="icon" href="https://evil.example/icon.svg"><link rel="icon" href="/favicon.svg?v=2"></head></html>',
            { headers: { 'content-type': 'text/html' } },
          );
        if (href === 'https://example.alirezaafshan.com/favicon.svg')
          return new Response(
            '<svg xmlns="http://www.w3.org/2000/svg"><circle r="4"/></svg>',
            {
              headers: { 'content-type': 'image/svg+xml' },
            },
          );
        throw new Error(`Unexpected request: ${href}`);
      },
    );
    expect(okIcon).toBe('https://example.alirezaafshan.com/favicon.svg');

    const unsafeSvg = await discoverIcon(
      'https://example.alirezaafshan.com',
      async (input) => {
        const href =
          typeof input === 'string'
            ? input
            : input instanceof URL
              ? input.href
              : input.url;
        if (href === 'https://example.alirezaafshan.com/')
          return new Response('<link rel="icon" href="/favicon.svg">');
        return new Response('<svg><script>alert(1)</script></svg>', {
          headers: { 'content-type': 'image/svg+xml' },
        });
      },
    );
    expect(unsafeSvg).toBeNull();
  });
});
