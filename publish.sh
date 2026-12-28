#!/bin/bash
# Builds and signs the APK, then publishes it with versions.json on the "download" branch, where the app looks for updates.
# Needs CLE and CLE_MDP (see build.sh). The branch keeps only the current version, so the repository stays small.
set -euo pipefail
cd "$(dirname "$0")"; : "${CLE:?signing key missing}" "${CLE_MDP:?key password missing}"
NOTES=$(python3 release-link.py --notes) # stops here if the changelog has nothing for this version
./build.sh
V=$(sed -n "s/.*VERSION = '\([0-9.]*\)'.*/\1/p" app/version.js); URL=$(git remote get-url origin); D=$(mktemp -d)
cp LightCOOK.apk "$D/"
python3 - "$V" "$D" "$NOTES" <<'PY'
import json, os, sys
v, d, notes = sys.argv[1:]; json.dump({'version': v, 'size': os.path.getsize(d + '/LightCOOK.apk'), 'notes': notes}, open(d + '/versions.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(d + '/README.md', 'w').write(f'# LightCOOK {v}\n\n[Download LightCOOK.apk](https://github.com/Kaiokrr/LightCOOK/raw/download/LightCOOK.apk) and open it on an Android phone (8 or later).\n')
PY
cd "$D"; git init -q -b download; git add -A; git -c user.name=Kaiokrr -c user.email=Kaiokrr@users.noreply.github.com commit -qm "LightCOOK $V"
git push -qf "$URL" download; echo "Published $V"; echo "Create the GitHub release:"; python3 "$OLDPWD/release-link.py"
