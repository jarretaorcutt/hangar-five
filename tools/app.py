"""The app: writes app-files.json, the list of files the site saves for offline use, and the download for a computer.

    python tools/app.py                 writes app-files.json
    python tools/app.py --check         fails when the list is old
    python tools/app.py --zip FOLDER    writes FOLDER/hangar-five.zip from the files git knows
"""
import json, subprocess, sys, zipfile
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
known = subprocess.run(['git', 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], cwd=ROOT, capture_output=True, text=True, encoding='utf8', check=True).stdout.split('\0')
NOT = ('.github/', 'tests/', 'tools/', 'docs/'); ONLY_WEB = ('sitemap.xml', 'robots.txt', 'netlify.toml', 'CITATION.cff', 'README.md', '.gitignore', '.gitattributes')
site = sorted(f for f in set(known) if f and (ROOT / f).is_file() and not f.startswith(NOT) and f not in ONLY_WEB and not f.startswith('google'))
kept = ['./'] + [f for f in site if not f.startswith('media/') and f not in ('app-files.json', 'sw.js', 'LICENSE', 'THIRD-PARTY.md')]
text = json.dumps({'files': kept}, indent=0) + '\n'; at = ROOT / 'app-files.json'
if '--check' in sys.argv:
    same = at.is_file() and json.loads(at.read_text('utf8'))['files'] == kept; print('app-files.json is up to date' if same else 'app-files.json is old: run python tools/app.py'); sys.exit(not same)
at.write_text(text, 'utf8', newline='\n'); print(f'wrote app-files.json: {len(kept)} files, {sum((ROOT / f).stat().st_size for f in kept[1:]) / 1e6:.1f} MB')
if '--zip' in sys.argv:
    out = Path(sys.argv[sys.argv.index('--zip') + 1]) / 'hangar-five.zip'; TOP = 'Hangar Five/'
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        def put(to, data, mode=0o644):
            i = zipfile.ZipInfo(TOP + to, (2026, 12, 29, 0, 0, 0)); i.create_system = 3; i.external_attr = (0o100000 | mode) << 16; i.compress_type = zipfile.ZIP_DEFLATED; z.writestr(i, data)
        lf = lambda p: p.read_bytes().replace(b'\r\n', b'\n'); crlf = lambda p: lf(p).replace(b'\n', b'\r\n'); A = ROOT / 'tools' / 'app'
        put('READ-ME-FIRST.txt', crlf(A / 'READ-ME-FIRST.txt')); put('LICENSE.txt', crlf(ROOT / 'LICENSE')); put('start-windows.cmd', crlf(A / 'start-windows.cmd')); put('start-mac-linux.command', lf(A / 'start-mac-linux.command'), 0o755); put('app/serve.ps1', crlf(A / 'serve.ps1'))
        for f in sorted(set(site) | {'app-files.json'}): put('site/' + f, (ROOT / f).read_bytes())
    print(f'wrote {out}: {out.stat().st_size / 1e6:.1f} MB')
