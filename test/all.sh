#!/bin/sh
# Every check over every model. Prints only what failed; the exit code says whether anything did.
# The pages are cut into many small parts, each well within its 100 seconds, and only JOBS of them run at a time.
cd "$(dirname "$0")/.." || exit 1
node -e 'process.exit(parseInt(process.versions.node) < 22 ? 1 : 0)' || { echo "FAILED: needs Node 22 or later, this is $(node -v)"; exit 1; }
PARTS=${PARTS:-120}; export EXTRA=$(ls data/keyboards | grep -v '^melgeek-o2.json' | sed 's/.json//' | paste -sd, -)
# The browsers keep their folders in here too, so one that was killed leaves nothing either.
export MAIN=$$ OUT=$(mktemp -d); export TMPDIR="$OUT/tmp"; mkdir "$TMPDIR" || exit 1
{
  echo 'data node test/data.mjs'; echo 'match node test/match.mjs'; echo 'skins node test/skins.mjs'; echo 'keys node test/keys.mjs'; echo 'shape node test/shape.mjs'; echo 'lights node test/lights.mjs'; echo 'pages node test/pages.mjs'; echo 'codes node test/codes.mjs'
  echo 'en node test/en.mjs'; echo 'ja env LANG_DIR=ja/ node test/en.mjs'; echo 'ko env LANG_DIR=ko/ node test/en.mjs'
  for i in 1 2 3 4 5 6; do echo "search$i env PART=$i/6 node test/search.mjs"; done
  for i in $(seq "$PARTS"); do echo "flows$i env PART=$i/$PARTS node test/e2e.mjs"; done
} > "$OUT/list"
[ -n "$EXTRA" ] && [ "$PARTS" -gt 0 ] && [ "${JOBS:=8}" -gt 0 ] && [ $(wc -l < "$OUT/list") -eq $((PARTS + 17)) ] || { echo 'FAILED: could not list the checks'; rm -r "$OUT"; exit 1; }
# A group of its own, so that stopping this stops the checks and their browsers. If this is killed outright, no further check starts.
set -m
xargs -P "$JOBS" -L 1 sh -c '[ $(ps -o ppid= -p $PPID) = $MAIN ] || exit 255; n=$1; shift; "$@" > "$OUT/$n.log" 2>&1 && : > "$OUT/$n.ok"' - < "$OUT/list" & all=$!
trap 'trap "" INT TERM HUP; kill -TERM -$all; wait $all; sleep 1; rm -r "$OUT"; exit 1' INT TERM HUP
wait $all; bad=0
for n in $(cut -d" " -f1 "$OUT/list"); do [ -f "$OUT/$n.ok" ] || { bad=1; echo "FAILED: $n"; grep -E '✗|Error' "$OUT/$n.log" || tail -5 "$OUT/$n.log"; }; done
rm -r "$TMPDIR"
if [ $bad = 0 ]; then rm -r "$OUT"; echo 'everything passed'; else echo "logs: $OUT"; fi
exit $bad
