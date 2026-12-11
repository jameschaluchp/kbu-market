#!/bin/sh
set -eu
: "${DATABASE_URL:?Set DATABASE_URL to a PostgreSQL connection URL}"
export PORT="${PORT:-3000}"
export HOSTNAME="${HOSTNAME:-0.0.0.0}"
node node_modules/prisma/build/index.js migrate deploy
if [ "${DEMO_SEED:-1}" = "1" ]; then
  node node_modules/prisma/build/index.js db seed
fi
exec "$@"
