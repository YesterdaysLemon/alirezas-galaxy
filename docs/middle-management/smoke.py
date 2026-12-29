"""Read and check the visible HTTP release served by a local preview or production."""
from hashlib import sha256
from pathlib import Path
import argparse
from urllib.request import urlopen
from urllib.parse import urljoin
p=argparse.ArgumentParser()
p.add_argument('url',help='the root URL of the staged site')
p.add_argument('--with-instruments',action='store_true')
a=p.parse_args()
root=a.url.rstrip('/')+'/'
def get(path):
 with urlopen(urljoin(root,path),timeout=20) as r:
  if r.status!=200:raise RuntimeError((path,r.status))
  return r.read()
def verify(path,check):
 if check.encode() not in get(path):raise RuntimeError('Missing expected content in '+path)
 print('OK',path or '/')
for path,text in [('', 'The missing factory'),('index.html','clerk.svg'),('archive.html','FN-01'),('stage.js?v=2','secondCasting()'),('the-missing-factory.html','middle-management.html#second'),('read-tr-01.html','id="opt-out"'),('read-es-02.html','id="trap"'),('read-wp-03.html','id="ward-circle"'),('read-art-04.html','id="clock"'),('read-essay.html','id="uuid"'),('read-lido.html','id="fork"'),('read-posi.html','id="cybersyn"'),('read-changelog.html','Three loose citations'),('read-glossary.html','id="fringe-locking"'),('middle-management.html','Run shift 1'),('the-missing-factory.html','middle-management.html#factory'),('reader.css?v=2','.mast h1'),('lexicon.js?v=2','All terms'),('changes.json?v=3','The second casting')]:verify(path,text)
verify('read-changelog.html', '10.2139/ssrn.7829959')
verify('read-essay.html', 'read-changelog.html#meincke')
verify('the-missing-factory.html', 'id="understudy"')
verify('changes.json?v=3', 'Who should understudy Basil?')
if a.with_instruments:
 verify('read-art-04.html','instruments.html#/art-04')
 verify('instruments.html','<script')
 verify('reader.js?v=2','instruments.html')
for path in ['results.csv','clerk.svg','mill.js','cast.js','works.svg','stage.png','archive.png']:
 if sha256(get(path)).digest()!=sha256((Path(__file__).resolve().parents[2]/'public'/'middle-management'/path).read_bytes()).digest():raise RuntimeError('Different bytes for '+path)
 print('OK',path)
