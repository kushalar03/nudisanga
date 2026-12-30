FROM node:24-bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates gosu util-linux \
    && rm -rf /var/lib/apt/lists/* \
    && npm install --global --ignore-scripts pnpm@10.32.1 \
    && npm cache clean --force

WORKDIR /app
COPY --chmod=0644 package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod --ignore-scripts
COPY --chown=node:node --chmod=0644 account-server.cjs ./
COPY railway-entrypoint.sh /usr/local/bin/railway-entrypoint
RUN chmod 0755 /usr/local/bin/railway-entrypoint

ENV NODE_ENV=production \
    KANNADA_RAILWAY_EDGE=1 \
    KANNADA_ACCOUNTS_DB=/data/kannada/accounts.sqlite
ENTRYPOINT ["/usr/local/bin/railway-entrypoint"]
CMD ["node", "/app/account-server.cjs"]
