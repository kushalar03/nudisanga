#!/bin/sh
set -eu
umask 077
cd "$(dirname "$0")/.."

node_modules/.bin/esbuild scripts/serve-learning-accounts.ts \
  --platform=node --packages=external --bundle --format=cjs \
  --outfile=server/accounts-runtime/account-server.cjs

stage=$(mktemp -d "${TMPDIR:-/tmp}/kannada-railway.XXXXXXXX")
for file in Dockerfile package.json pnpm-lock.yaml account-server.cjs railway.json railway-entrypoint.sh; do
  cp "server/accounts-runtime/$file" "$stage/"
done
printf '%s\n' "$stage"
