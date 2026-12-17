"""Assemble a static archive in an empty, isolated directory. No remote operations."""
import argparse, shutil
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
SOURCE=ROOT/'public'/'middle-management'
MIRROR='https://alirezaafshan.com/middle-management/'
LIVE='https://iems.alirezaafshan.com/'
def bail(msg):raise SystemExit(msg)
p=argparse.ArgumentParser()
g=p.add_mutually_exclusive_group(required=True)
g.add_argument('--original',type=Path,help='clean public build directory of the existing IEMS instrument SPA')
g.add_argument('--preview',action='store_true',help='reader only, links out to existing public instruments')
p.add_argument('--out',type=Path,required=True,help='fresh destination, outside both inputs')
a=p.parse_args()
if a.out.is_symlink():bail('Choose a new, unused --out path')
out=a.out.resolve()
if out.exists() or out.is_symlink():bail('Choose a new, unused --out path')
if SOURCE in out.parents:bail('Choose a destination outside the edition')
mapping={f.name:({'index.html':'middle-management.html','archive.html':'index.html'}.get(f.name,f.name)) for f in SOURCE.iterdir() if f.is_file()}
if a.original:
 src=a.original.resolve()
 if src in out.parents or src==out or not (src/'index.html').is_file():bail('Supply a separate existing web build with index.html')
 if any(x.is_symlink() for x in src.rglob('*')):bail('Symlinks present. Stage from a self-contained public build.')
 collision=set(x.name.casefold() for x in src.iterdir()).intersection(set(mapping.values())|{'instruments.html','archive.html'})-{'index.html'}
 if collision:bail('Name collision in old build: '+', '.join(sorted(collision)))
 old=(src/'index.html').read_text(encoding='utf-8')
 if 'reader.js' in old or '<script' not in old or 'iems' not in old.lower() and 'experimental machine' not in old.lower():bail('Expected the original IEMS instrument shell, not an arbitrary site or this reader.')
 # Keep existing assets and the old entry side by side so relative paths work.
 shutil.copytree(src,out)
 (out/'index.html').rename(out/'instruments.html')
else:
 out.mkdir(parents=True)
for old,new in mapping.items():
 source=SOURCE/old
 destination=out/new
 if source.suffix not in ('.html','.js','.json'):
  shutil.copyfile(source,destination)
  continue
 s=source.read_text(encoding='utf-8')
 # New hostname, clean page paths. Keep versioned asset links.
 s=s.replace('.html?ed=2','.html')
 if old.endswith('.html'):
  s=s.replace('index.html','middle-management.html').replace('archive.html','index.html')
  s=s.replace(MIRROR,LIVE)
  if a.original:s=s.replace(LIVE+'#/','instruments.html#/')
 if old=='reader.js' and a.original:
  # Bookmarks using the old hash router continue to open the interactive instruments.
  route='if(target) location.replace(target+"?ed=2")'
  if route not in s:bail('Update the hash router for the revised reader.')
  s=s.replace(route,"""if(location.hash.startsWith('#/')) location.replace('instruments.html'+location.hash)""")
 destination.write_text(s,encoding='utf-8')
shutil.copyfile(out/'index.html',out/'archive.html')
print('Staged',out)
print('Reader only. Keep private for preview.' if a.preview else 'Instruments preserved. Test this build before release.')
