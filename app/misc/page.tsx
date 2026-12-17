import Link from 'next/link';
import type { Metadata } from 'next';
import { GalaxyIndex } from '@/components/galaxy-index';
import { siteIdentity } from '@/data/site';
import { MiscPicker } from './picker';
import './picker.css';

const title = 'Miscellaneous · Alireza’s Galaxy';
const description = 'A shelf of pixel badges for your website, a few things I’ve written, and a hello.';

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: '/misc' },
  openGraph: {
    title, description, url: '/misc', type: 'website',
    images: [{ url: '/og.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og.png'] },
};

export default function MiscPage() {
  return (
    <main className="misc">
      <div className="misc-sky"><GalaxyIndex scenery /></div>
      <div className="spore-corner">
        <span className="spore-canopy-spiral" aria-hidden="true" />
        <Link className="sprawl-mark" aria-label="Alireza Afshan — return home" href="/">
          <span>alireza</span><span>afshan</span>
        </Link>
      </div>
      <MiscPicker origin={siteIdentity.origin} />
    </main>
  );
}
