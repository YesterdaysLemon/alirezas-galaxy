'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { badges, badgeEmbed, matchesBadge, type Badge } from '@/data/badges';

const marks = {
  badges: 'M3 5h18v14H3z M3 15l5-5 5 5 3-3 5 5 M16 8h1',
  writing: 'M12 7C9 5 5 4 2 5v13c4-1 7 0 10 2 3-2 6-3 10-2V5c-3-1-7 0-10 2v13',
  hello: 'M3 11a9 8 0 1 1 5 7l-5 2 1-5z M9 10h.2 M15 10h.2 M9 13q3 3 6 0',
  search: 'M16 16l5 5 M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Z',
  code: 'M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  link: 'M9 15l6-6 M11 6l2-2a5 5 0 0 1 7 7l-3 3M13 18l-2 2a5 5 0 0 1-7-7l3-3',
  close: 'M6 6l12 12M6 18 18 6',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  go: 'M5 19 19 5M6 5h13v13',
};

function Icon({ name }: { name: keyof typeof marks }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"><path d={marks[name]} /></svg>;
}

const readings = [
  {
    slug: 'heart-wall-sampling', tag: 'Model behavior',
    title: 'One prompt, 550 heart walls',
    text: 'Ask a coding agent for a wall of hearts. Now do it 549 more times. How often is the wall a red rectangle?',
  },
  {
    slug: 'voice-without-a-prescribed-self', tag: 'Model behavior',
    title: 'A voice without a prescribed self',
    text: 'What happens to a model’s voice if you leave out the examples that tell it how it feels?',
  },
  {
    slug: 'ghz-closure', tag: 'Mathematics',
    title: 'GHZ tensors in the closure of matching tensors',
    text: 'How getting arbitrarily close to a solution rules out a family of proof strategies for the Krenn–Gu conjecture.',
  },
];

function Writing() {
  return (
    <section className="mx-reading" aria-label="Selected writing">
      {readings.map((note) => (
        <a key={note.slug} href={`https://lyrebird.alirezaafshan.com/papers/${note.slug}/`}>
          <span><small>{note.tag}</small><strong>{note.title}</strong>{note.text}</span>
          <Icon name="go" />
        </a>
      ))}
      <a className="mx-more" href="https://lyrebird.alirezaafshan.com/">All research notes on Lyrebird <Icon name="go" /></a>
    </section>
  );
}

function Hello() {
  return (
    <section className="mx-hello">
      <Image unoptimized width={200} height={40} src="/badges/orbit.png" alt="" />
      <h2>hi, i’m alireza :D</h2>
      <p>Somewhere in here there’s a <a href="https://worm.alirezaafshan.com/">worm with 302 neurons</a>, a <a href="https://fish.alirezaafshan.com/">fish tank</a> that got a little out of hand, and a <a href="https://proof-bonsai.alirezaafshan.com/">tree that grows as you prove things</a>.</p>
      <p>They all needed somewhere to live. So now every project gets a planet.</p>
      <p>If you found your way here from somebody else’s tiny button, hello twice. Take <a href="#badges">one of mine</a> for the road, or follow the <Link href="/#webring">web ring</Link> to somebody else’s corner of the universe.</p>
      <a className="mx-mail" href="mailto:mail@alirezaafshan.com">mail@alirezaafshan.com</a>
    </section>
  );
}

function BadgeActions({ item, animated, origin }: {
  item: Badge; animated: boolean; origin: string;
}) {
  const [copied, setCopied] = useState('');
  const [manual, setManual] = useState('');
  const src = animated ? item.gif : item.png;

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(''), 2200);
    return () => window.clearTimeout(id);
  }, [copied]);

  async function copy(kind: 'HTML' | 'Link') {
    const value = kind === 'HTML' ? badgeEmbed(origin, item, animated) : origin + src;
    try {
      await navigator.clipboard.writeText(value);
      setManual('');
      setCopied(kind);
    } catch {
      setManual(value);
    }
  }

  return (
    <>
      <div className="mx-actions">
        <button className="mx-primary" onClick={() => copy('HTML')}><Icon name="code" />{copied === 'HTML' ? 'Copied!' : 'Copy HTML'}</button>
        <button onClick={() => copy('Link')}><Icon name="link" />{copied === 'Link' ? 'Copied!' : 'Copy link'}</button>
        <a href={src} download={`alireza-${item.id}.${animated ? 'gif' : 'png'}`} title="Download badge" aria-label="Download badge"><Icon name="download" /></a>
      </div>
      <output className="sr-only">{copied && copied + ' copied'}</output>
      {manual && <textarea aria-label="Select and copy" readOnly onFocus={(event) => event.target.select()} value={manual} />}
    </>
  );
}

function Inspector({ item, animated, origin, toggle }: {
  item: Badge; animated: boolean; origin: string; toggle: () => void;
}) {
  const src = animated ? item.gif : item.png;
  const scale = item.height === 88 ? 2 : item.width === 32 ? 4 : item.width === 88 ? 3 : 1;

  return (
    <section className="mx-view" aria-label="Selected badge">
      <div className="mx-caption" aria-live="polite">
        <h2>{item.name}</h2><span>{item.width} × {item.height}</span>
      </div>
      <div className="mx-hologram">
        <span className="mx-beam" />
        <span className="mx-pad" />
        <a key={src} href={src} aria-label={`Open ${item.name} at actual size`}>
          <Image unoptimized width={item.width * scale} height={item.height * scale} src={src} alt={`Alireza’s Galaxy — ${item.name}`} />
        </a>
      </div>
      <fieldset className="mx-formats" aria-label="Badge format">
        <button aria-pressed={animated} onClick={() => { if (!animated) toggle(); }}>Animated GIF</button>
        <button aria-pressed={!animated} onClick={() => { if (animated) toggle(); }}>Still PNG</button>
      </fieldset>
      <BadgeActions key={src} item={item} animated={animated} origin={origin} />
    </section>
  );
}

const sections = ['badges', 'writing', 'hello'] as const;

export function MiscPicker({ origin }: { origin: string }) {
  const [section, setSection] = useState<(typeof sections)[number]>('badges');
  const [query, setQuery] = useState('');
  const [current, setCurrent] = useState(badges[0]);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motion = () => setAnimated(!media.matches);
    function visit() {
      const hash = window.location.hash.slice(1);
      setSection(hash === 'writing' || hash === 'hello' ? hash : 'badges');
      setCurrent(badges.find((b) => b.id === hash) ?? badges[0]);
      setQuery('');
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (event.target instanceof HTMLInputElement) {
        setQuery('');
        event.target.blur();
      } else if (!(event.target instanceof HTMLTextAreaElement)) window.location.assign('/');
    }
    motion();
    visit();
    media.addEventListener('change', motion);
    window.addEventListener('hashchange', visit);
    window.addEventListener('keydown', escape);
    return () => {
      media.removeEventListener('change', motion);
      window.removeEventListener('hashchange', visit);
      window.removeEventListener('keydown', escape);
    };
  }, []);

  const shown = badges.filter((item) => matchesBadge(item, query));
  const active = shown.includes(current) ? current : shown[0];
  function select(item: Badge) {
    setCurrent(item);
    window.history.replaceState(window.history.state, '', '#' + item.id);
  }
  return (
    <div className="mx-wrap">
      <div className="mx-case">
        <header className="mx-crown">
          <span className="mx-medal" aria-hidden="true" />
          <h1>miscellaneous</h1>
          <Link href="/" aria-label="Close and return to the galaxy" title="Return to the galaxy (Esc)"><Icon name="close" /></Link>
        </header>
        <div className="mx-glass">
          <div className="mx-tools">
            <nav aria-label="Miscellaneous">
              {sections.map((tab) => (
                <a href={'#' + tab} key={tab} aria-current={section === tab ? 'page' : undefined}>
                  <Icon name={tab} />{tab}
                </a>
              ))}
            </nav>
            {section === 'badges' && <label className="mx-search">
              <Icon name="search" />
              <input type="search" aria-label="Search badges" placeholder="Search badges" value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>}
          </div>
          {section === 'badges' ? (
            <div className="mx-body">
              {active ? <>
                <section className="mx-grid" aria-label="Web badges">
                  {shown.map((b) => (
                    <button key={b.id} aria-pressed={b === active} title={`${b.name} · ${b.width} × ${b.height}`} onClick={() => select(b)}>
                      <span><Image unoptimized src={b.png} width={b.width} height={b.height} alt="" /></span>
                      {b.name}
                    </button>
                  ))}
                </section>
                <Inspector item={active} origin={origin} animated={animated} toggle={() => setAnimated(!animated)} />
              </> : <output className="mx-empty">No matching badges. <button onClick={() => setQuery('')}>Show all badges</button></output>}
            </div>
          ) : section === 'writing' ? <Writing /> : <Hello />}
        </div>
      </div>
    </div>
  );
}
