#!/usr/bin/env bash
# Applies every migration to a throwaway local Postgres, twice, then runs the
# access checks. Never connects to a Supabase project.
# Usage: bash verify-migrations.sh [extra-checks.sql ...]
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repo="$(cd "$here/../../../.." && pwd)"
extra=()
for file in "$@"; do extra+=("$(realpath "$file")"); done

bin="$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1 || true)"
[ -n "$bin" ] || bin="$(dirname "$(command -v initdb || true)")"
if [ ! -x "$bin/initdb" ]; then
  echo "Postgres server binaries (initdb, pg_ctl) not found; install PostgreSQL first." >&2
  exit 2
fi

work="$(mktemp -d)"
# initdb refuses to run as root, so hand the cluster to the postgres user.
run=()
if [ "$(id -u)" = 0 ]; then
  chown postgres "$work"
  run=(runuser -u postgres --)
fi
cleanup() {
  "${run[@]}" "$bin/pg_ctl" -D "$work/data" -m immediate stop >/dev/null 2>&1 || true
  rm -rf "$work"
}
trap cleanup EXIT

cd "$work"
"${run[@]}" "$bin/initdb" -D "$work/data" -U postgres -A trust -E UTF8 --locale=C.UTF-8 >/dev/null
# Socket only, no TCP port: cannot collide with, or be mistaken for, another database.
"${run[@]}" "$bin/pg_ctl" -D "$work/data" -w -l "$work/log" \
  -o "-c listen_addresses='' -k $work -c wal_level=logical" start >/dev/null

# Files are piped in because the postgres user may not be able to read the checkout.
apply() {
  if ! "${run[@]}" env -u PGHOST -u PGSERVICE PGOPTIONS='-c client_min_messages=warning' \
    "$bin/psql" -X -q -v ON_ERROR_STOP=1 -h "$work" -U postgres -d postgres <"$1"; then
    echo "FAILED: $1" >&2
    exit 1
  fi
}

apply "$here/supabase-stubs.sql"
for pass in first second; do
  for file in "$repo"/supabase/migrations/*.sql; do apply "$file"; done
  apply "$repo/supabase/seed.sql"
  echo "ok: $pass pass over all migrations and seed.sql"
done
for file in "$here/access-checks.sql" "${extra[@]}"; do
  apply "$file"
  echo "ok: $(basename "$file")"
done
