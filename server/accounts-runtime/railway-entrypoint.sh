#!/bin/sh
set -eu
umask 077

if [ "${RAILWAY_VOLUME_MOUNT_PATH:-}" != /data ] || ! mountpoint -q /data; then
  echo "Attach a persistent volume at /data before starting the account service." >&2
  exit 1
fi

install -d -m 0700 -o node -g node /data/kannada
exec gosu node "$@"
