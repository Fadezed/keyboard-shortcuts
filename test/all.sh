#!/bin/sh
# Every check over every model, side by side. Prints only what failed; the exit code says whether anything did.
cd "$(dirname "$0")/.." || exit 1
export EXTRA=$(ls data/keyboards | grep -v '^melgeek-o2.json' | sed 's/.json//' | paste -sd, -)
OUT=$(mktemp -d); bad=0; pids=
run() { n=$1; shift; "$@" > "$OUT/$n" 2>&1 & pids="$pids $!:$n"; }
run data node test/data.mjs; run match node test/match.mjs; run en node test/en.mjs; run skins node test/skins.mjs; run keys node test/keys.mjs
run flows1 env PART=1/3 node test/e2e.mjs; run flows2 env PART=2/3 node test/e2e.mjs; run flows3 env PART=3/3 node test/e2e.mjs
for p in $pids; do wait "${p%%:*}" || { bad=1; echo "FAILED: ${p#*:}"; grep -E '✗|Error' "$OUT/${p#*:}" || tail -5 "$OUT/${p#*:}"; }; done
[ $bad = 0 ] && echo 'everything passed'
exit $bad
