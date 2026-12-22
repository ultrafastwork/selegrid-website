#!/usr/bin/env bash
# Builds and starts one release on the server.
#
#   SITE_DOMAIN=selegrid.ultrafast.work release.sh <git ref>
#
# Run by .github/workflows/deploy.yml after it fetched <ref> into
# <site folder>/repo.git. Guide:
# .agents/docs/deployments/Deployment-&-Git-Workflow.md.
#
# Layout (the CloudPanel site folder, ~/htdocs/selegrid.ultrafast.work):
#   .env                         server settings, linked into every release
#   repo.git/                    bare repository; the deploy fetches into it
#   releases/<time>-<commit>/    one folder per release: code, node_modules, dist
#   current -> releases/...      what pm2 runs
#
# Order: build the new release in its own folder (a failure stops here and
# the running release is untouched), switch `current`, restart pm2, and check
# /api/health. If the new release does not answer, `current` goes back to the
# previous release.
set -euo pipefail

ref="${1:?usage: release.sh <git ref>}"
domain="${SITE_DOMAIN:?SITE_DOMAIN is not set}"
home="${SELEGRID_WEBSITE_HOME:-$HOME/htdocs/$domain}"
repo="$home/repo.git"
releases="$home/releases"
current="$home/current"
health_url="${HEALTH_URL:-http://127.0.0.1:7812/api/health}"
keep="${KEEP_RELEASES:-3}"
env_file="$home/.env"
app="selegrid-website"

# Baked into the build: canonical links, Open Graph tags, the sitemap.
export VITE_SITE_URL="https://$domain"

log() { printf '[release] %s\n' "$*"; }

commit="$(git --git-dir="$repo" rev-parse --verify --quiet "$ref^{commit}")" \
	|| { log "Unknown ref: $ref"; exit 1; }
name="$(date -u +%Y%m%dT%H%M%SZ)-${commit:0:12}"
dir="$releases/$name"
previous=""
if [ -L "$current" ]; then previous="$(readlink -f "$current")"; fi
switched=0

# An unfinished release is removed; a release that was switched to stays
# for inspection (the next deploy prunes it).
cleanup() {
	local status=$?
	if [ "$status" -ne 0 ] && [ "$switched" -eq 0 ] && [ -d "$dir" ]; then
		cd "$home"
		rm -rf "$dir"
		log "Failed before the switch; removed $name. The running release is unchanged."
	fi
}
trap cleanup EXIT

switch_to() {
	ln -sfn "$1" "$current.next"
	mv -Tf "$current.next" "$current"
}

restart() {
	SELEGRID_WEBSITE_APP_DIR="$current" pm2 startOrRestart "$current/ecosystem.config.cjs" --env production
}

# The new process answers /api/health and runs from the expected folder.
healthy() {
	local expected="$1" pid
	for _ in $(seq 1 30); do
		pid="$(pm2 pid "$app" 2>/dev/null || true)"
		if [ -n "$pid" ] && [ "$pid" != "0" ] \
			&& [ "$(readlink -f "/proc/$pid/cwd" 2>/dev/null)" = "$expected" ] \
			&& curl -fsS -o /dev/null "$health_url"; then
			return 0
		fi
		sleep 1
	done
	return 1
}

mkdir -p "$releases"
[ ! -e "$dir" ] || { log "$dir already exists"; exit 1; }
log "Building $name from $ref for $VITE_SITE_URL"
mkdir "$dir"
git --git-dir="$repo" archive "$commit" | tar -x -C "$dir"
printf '%s %s\n' "$commit" "$ref" > "$dir/REVISION"
# Optional: the site runs without it. The values exported here and in
# ecosystem.config.cjs win over the file.
if [ -f "$env_file" ]; then ln -s "$env_file" "$dir/.env"; fi

# 1. Install and build in the new folder only.
cd "$dir"
pnpm install --frozen-lockfile
pnpm build

# 2. Switch and restart. A failing restart falls through to the check, which
#    goes back to the previous release.
log "Switching to $name"
switch_to "$dir"
switched=1
restart || log "pm2 reported an error."

# 3. Check, or go back.
if ! healthy "$(readlink -f "$dir")"; then
	log "Health check failed for $name."
	if [ -n "$previous" ] && [ -d "$previous" ]; then
		switch_to "$previous"
		restart
		pm2 save
		log "Rolled back to $(basename "$previous")."
	fi
	exit 1
fi
pm2 save
log "Running $name"

# 4. Keep the newest $keep releases, plus the previous one.
find "$releases" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort -r | tail -n "+$((keep + 1))" |
	while read -r old; do
		[ "$releases/$old" = "$previous" ] && continue
		rm -rf "${releases:?}/$old"
		log "Pruned release $old"
	done
