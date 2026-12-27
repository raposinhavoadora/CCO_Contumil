"""Builds the two 2028 simulators and writes them to 2028/index.html and portugal/index.html.

    cd source && python3 build.py

Python 3 only. The 2030 simulator has no source here: edit ../index.html directly."""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
CSS = """ .sheet p a, .help p a { color: var(--ip); text-underline-offset: 2px; } .sheet p a:hover, .help p a:hover { color: var(--ink); }
 a:focus-visible { outline: 2px solid var(--ip); outline-offset: 2px; }
"""
PAGES = {
    'north': ('2028', [('../portugal/', 'Portugal 2028', 'a rede nacional completa'), ('../', 'Contumil 2030', 'com a alta velocidade até Vigo')]),
    'portugal': ('portugal', [('../2028/', 'Contumil 2028', 'só a rede a norte de Aveiro'), ('../', 'Contumil 2030', 'com a alta velocidade até Vigo')]),
}

def once(s, a, b):
    assert s.count(a) == 1, (s.count(a), a)
    return s.replace(a, b)

for src, (out, links) in PAGES.items():
    d = os.path.join(HERE, src)
    subprocess.run([sys.executable, 'build.py'], cwd=d, check=True)
    s = open(os.path.join(d, 'dist.html'), encoding='utf-8').read()
    text = lambda attr: ', e '.join(f'<a href="{u}"{attr}>{n}</a>, {w}' for u, n, w in links) + '.'
    i = s.rindex('</style>', 0, s.index('id="start"')); s = s[:i] + CSS + s[i:]
    s = once(s, '    <p class="sec">Turno</p>', '    <p>Outras versões: ' + text('') + '</p>\n    <p class="sec">Turno</p>')
    s = once(s, '<p class="sec">Atalhos</p>', '<p class="sec">Outras versões</p>\n<p>' + text(' target="_blank" rel="noopener"') + '</p>\n<p class="sec">Atalhos</p>')
    p = os.path.join(HERE, '..', out, 'index.html')
    os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8').write(s)
    print('wrote', os.path.relpath(p, os.path.join(HERE, '..')), len(s))
