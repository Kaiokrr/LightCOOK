#!/usr/bin/env python3
"""Prints a link that opens GitHub's "New release" page already filled in, from version.js and RELEASE_NOTES.md."""
import pathlib, re, urllib.parse
here = pathlib.Path(__file__).parent; v = re.search(r"VERSION = '([\d.]+)'", (here / 'app/version.js').read_text())[1]
notes = (here / 'RELEASE_NOTES.md').read_text(encoding='utf-8').strip()
raw = 'https://github.com/Kaiokrr/LightCOOK/raw'
body = f"""<img src="{raw}/main/docs/cover.jpg" alt="LightCOOK" width="100%">

### What's new
{notes}

### Install / Installer
Download [LightCOOK.apk]({raw}/download/LightCOOK.apk) on an Android phone (8 or later) and open it.
Télécharge [LightCOOK.apk]({raw}/download/LightCOOK.apk) sur un téléphone Android (8 ou plus) et ouvre-le.
"""
print('https://github.com/Kaiokrr/LightCOOK/releases/new?' + urllib.parse.urlencode({'tag': 'v' + v, 'target': 'main', 'title': 'LightCOOK ' + v, 'body': body}, quote_via=urllib.parse.quote))
