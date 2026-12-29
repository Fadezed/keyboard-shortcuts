#!/bin/sh
# Every check over every model, side by side. Prints only what failed; the exit code says whether anything did.
cd "$(dirname "$0")/.." || exit 1
export EXTRA=$(ls data/keyboards | grep -v '^melgeek-o2.json' | sed 's/.json//' | paste -sd, -)
OUT=$(mktemp -d); bad=0; pids=
run() { n=$1; shift; "$@" > "$OUT/$n" 2>&1 & pids="$pids $!:$n"; }
run data node test/data.mjs; run match node test/match.mjs; run en node test/en.mjs; run ja env LANG_DIR=ja/ node test/en.mjs; run ko env LANG_DIR=ko/ node test/en.mjs; run skins node test/skins.mjs; run keys node test/keys.mjs; run shape node test/shape.mjs; run lights node test/lights.mjs
for i in $(seq 12); do run flows$i env PART=$i/12 node test/e2e.mjs; done
for p in $pids; do wait "${p%%:*}" || { bad=1; echo "FAILED: ${p#*:}"; grep -E '✗|Error' "$OUT/${p#*:}" || tail -5 "$OUT/${p#*:}"; }; done
[ $bad = 0 ] && echo 'everything passed'
exit $bad
