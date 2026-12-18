# Copies the MetaHub forum (metahub-site/app/assets) into this repo and adapts it for MetaPeers:
# its own browser storage key (both sites share the vanioljantunes.github.io origin), and class/file links
# that point back to the MetaHub copy. Run: python tools/port_forum.py [metahub-site/app/assets]
import json, pathlib, sys, re
src = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'C:/Users/vanio/metahub-site/app/assets')
dst = pathlib.Path(__file__).resolve().parent.parent / 'assets'
MH = 'https://vanioljantunes.github.io/metahub-site/app/'
js = (src / 'forum.js').read_text(encoding='utf-8')
for a, b in [("var KEY = 'mh-forum-v2', ME_KEY = 'mh-forum-me';", "var KEY = 'mp-forum-v1', ME_KEY = 'mp-forum-me';"), ("href: 'lesson.html?id=' + v.id", "href: '" + MH + "lesson.html?id=' + v.id")]:
    assert a in js, a
    js = js.replace(a, b)
(dst / 'forum.js').write_text(js, encoding='utf-8', newline='\n')
for f in ['forum.css', 'forum-seed.json', 'search-engine.js', 'videos.json']:
    (dst / f).write_text((src / f).read_text(encoding='utf-8'), encoding='utf-8', newline='\n')
files = json.loads((src / 'files.json').read_text(encoding='utf-8'))
for f in files:
    if f.get('href') and not re.match(r'https?:', f['href']): f['href'] = MH + f['href']
(dst / 'files.json').write_text(json.dumps(files, ensure_ascii=False), encoding='utf-8', newline='\n')
seed = (dst / 'forum-seed.json').read_text(encoding='utf-8')
seed = re.sub(r'"href": "(?!https?:)([^"]+)"', lambda m: '"href": "' + MH + m.group(1) + '"', seed)
(dst / 'forum-seed.json').write_text(seed, encoding='utf-8', newline='\n')
print('forum ported')
