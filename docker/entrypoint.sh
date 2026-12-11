#!/bin/sh
set -eu
: "${DATABASE_URL:?Set DATABASE_URL to a PostgreSQL connection URL}"
node node_modules/prisma/build/index.js migrate deploy
if [ "${DEMO_SEED:-1}" = "1" ]; then
  node node_modules/prisma/build/index.js db seed
fi
exec "$@"
