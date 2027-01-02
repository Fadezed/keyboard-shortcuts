#!/bin/sh
# What has to hold before anything goes out, in under a minute: the data, a build, and everything but opening every model at every size, which is all.sh.
# FLOWS=0 leaves out what needs a browser.
cd "$(dirname "$0")/.." || exit 1
node -e 'process.exit(parseInt(process.versions.node) < 22 ? 1 : 0)' || { echo "FAILED: needs Node 22 or later, this is $(node -v)"; exit 1; }
node test/data.mjs && node build.mjs || { echo 'FAILED: data or build'; exit 1; }
OUT=$(mktemp -d) || exit 1; export TMPDIR="$OUT" EXTRA=; all=
trap 'kill $all 2>/dev/null; wait; rm -rf "$OUT"' EXIT; trap 'exit 1' INT TERM HUP
run() { n=$1; shift; { "$@" > "$OUT/$n.log" 2>&1 && : > "$OUT/$n.ok"; } & all="$all $!"; names="$names $n"; }
names=; for t in pages codes match skins keys shape lights; do run "$t" node "test/$t.mjs"; done
for i in 1 2 3; do run "search$i" env PART=$i/3 node test/search.mjs; [ "$FLOWS" = 0 ] || run "flows$i" env PART=$i/3 node test/e2e.mjs; done
wait; bad=0
for n in $names; do [ -f "$OUT/$n.ok" ] || { bad=1; echo "FAILED: $n"; grep -E '✗|Error' "$OUT/$n.log" || tail -5 "$OUT/$n.log"; }; done
[ $bad = 0 ] && echo 'everything passed'; exit $bad
