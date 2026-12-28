#!/usr/bin/env python3
"""Prints a link that opens GitHub's "New release" page already filled in, from version.js and CHANGELOG.md.
With --notes, prints only the notes of the current version (used by publish.sh)."""
import pathlib, re, sys, urllib.parse
here = pathlib.Path(__file__).parent; v = re.search(r"VERSION = '([\d.]+)'", (here / 'app/version.js').read_text())[1]
found = re.search(r'^## ' + re.escape(v) + r'\b.*?\n(.*?)(?=^## |\Z)', (here / 'CHANGELOG.md').read_text(encoding='utf-8'), re.M | re.S)
if not found: sys.exit(f'CHANGELOG.md has no "## {v}" section')
notes = found[1].strip()
if '--notes' in sys.argv: print(notes); sys.exit()
site, raw = 'https://kaiokrr.github.io/LightCOOK/installer', 'https://github.com/Kaiokrr/LightCOOK/raw'
body = f"""<img src="{raw}/main/docs/cover.jpg" alt="LightCOOK" width="100%">

### What's new
{notes}

### Install / Installer
On an Android phone (8 or later), open [the install page]({site}).
Sur un téléphone Android (8 ou plus), ouvre [la page d'installation]({site}).
"""
print('https://github.com/Kaiokrr/LightCOOK/releases/new?' + urllib.parse.urlencode({'tag': 'v' + v, 'target': 'main', 'title': 'LightCOOK ' + v, 'body': body}, quote_via=urllib.parse.quote))
