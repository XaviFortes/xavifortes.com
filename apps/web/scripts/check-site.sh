#!/bin/sh
# One fixed, public target. Never accept addresses or input from web requests.
set -eu
umask 077
dir=$(mktemp -d)
trap 'rm -f "$dir/body" "$dir/history" "$dir/next" "$dir/snapshot"; rmdir "$dir"' EXIT
: > "$dir/history"
while :; do
  sample=-1
  if result=$(curl --silent --max-time 8 --max-filesize 524288 \
      --output "$dir/body" --write-out '%{http_code} %{time_total}' \
      https://xavifortes.com/) && [ "${result%% *}" = "200" ] &&
      grep -q '<title>Xavi Fortes' "$dir/body"; then
    sample=${result#* }
  fi
  minute=$(( $(date +%s) / 60 ))
  printf '%s %s\n' "$minute" "$sample" >> "$dir/history"
  awk -v now="$minute" '$1 > now-60 && $1 <= now' "$dir/history" > "$dir/next"
  mv "$dir/next" "$dir/history"
  awk -f /opt/summary.awk "$dir/history" > "$dir/snapshot"
  mv "$dir/snapshot" /tmp/site-summary.json
  sleep "$(( 60 - $(date +%s) % 60 ))"
done
