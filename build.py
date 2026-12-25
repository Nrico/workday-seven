#!/usr/bin/env python3
"""Puts src/ together into the single file docs/index.html."""
from pathlib import Path
here = Path(__file__).parent
page = (here / 'src/index.html').read_text()
for mark, name in (('/*STYLE*/', 'style.css'), ('/*FIGURE*/', 'figure.js'), ('/*APP*/', 'app.js')):
    assert page.count(mark) == 1, mark
    page = page.replace(mark, (here / 'src' / name).read_text())
(here / 'docs/index.html').write_text(page)
print('docs/index.html', len(page) // 1024, 'KB')
