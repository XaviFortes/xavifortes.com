#!/bin/sh
set -eu
# A sampler failure must not take the portfolio offline. Stale data is hidden.
sh /opt/check-site.sh &
exec nginx -g 'daemon off;'
