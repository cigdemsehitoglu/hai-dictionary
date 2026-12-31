"""Unpacks data-src/moe-revised.zip (CC BY-ND 3.0 TW) into public/data/moe/ shards.
Skipped automatically when HAI_FREE_ONLY=1 for strictly DFSG-free builds."""
import collections, io, json, os, re, shutil, zipfile
from xml.etree.ElementTree import iterparse

OUT = 'public/data/moe'
ZIP = 'data-src/moe-revised.zip'
HAN = re.compile(r'[\u3400-\u9fff\U00020000-\U0003ffff]')
NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'

if os.environ.get('HAI_FREE_ONLY') == '1' or not os.path.exists(ZIP):
    shutil.rmtree(OUT, ignore_errors=True)
    raise SystemExit(0)

outer = zipfile.ZipFile(ZIP)
big = max((i for i in outer.infolist() if i.filename.endswith('.xlsx')), key=lambda i: i.file_size)
book = zipfile.ZipFile(io.BytesIO(outer.read(big)))
shared, names = [], None
for _, e in iterparse(book.open('xl/sharedStrings.xml')):
    if e.tag == NS + 'si':
        shared.append(''.join(t.text or '' for t in e.iter(NS + 't')).replace('_x000D_', '').strip())
        e.clear()

shards = collections.defaultdict(lambda: collections.defaultdict(list))
count = 0
for _, e in iterparse(book.open('xl/worksheets/sheet1.xml')):
    if e.tag != NS + 'row':
        continue
    r = {}
    for c in e:
        v = c.find(NS + 'v')
        r[re.match('[A-Z]+', c.get('r'))[0]] = '' if v is None else shared[int(v.text)] if c.get('t') == 's' else v.text
    e.clear()
    if names is None:
        names = r
        continue
    row = {names[k]: v for k, v in r.items() if k in names}
    t, text = row.get('字詞名', ''), row.get('釋義', '')
    if not text or not HAN.search(t):
        continue
    shards[ord(t[0]) % 512][t].append([
        row.get('漢語拼音', '').strip(),
        text,
        row.get('相似詞', '').strip(),
        row.get('相反詞', '').strip(),
    ])
    count += 1

shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(OUT, exist_ok=True)
for k, v in shards.items():
    with open(f'{OUT}/{k}.json', 'w', encoding='utf-8') as f:
        json.dump(v, f, ensure_ascii=False, separators=(',', ':'))
print(f'Prepared {len(shards)} MOE shards ({count} entries) in {OUT}/')
