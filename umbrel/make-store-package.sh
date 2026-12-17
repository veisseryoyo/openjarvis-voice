#!/usr/bin/env bash
# Generate a release candidate locally. Does not publish a store or start services.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
pin=e2146e0f8ac1626270a8b37b3f80b095b39fb715
version=0.5.16
runtime="hooks/runtime-$version"
if [[ $# != 2 || ( $1 != yoyo && $1 != jarvis-local ) ]]; then
 printf 'Usage: %s {yoyo|jarvis-local} NEW_OUTPUT_DIRECTORY\n' "$0" >&2
 exit 2
fi
store_id=$1
if [[ $store_id == yoyo ]]; then name='Yoyo'; else name='OpenJarvis (local)'; fi
out=$2
app_id="$store_id-openjarvis"
# Refuse an existing destination; never overwrite the real store.
if [[ -e $out || -L $out ]]; then printf 'Choose a new output directory.\n' >&2; exit 2; fi
git cat-file -e "$pin^{commit}"
mkdir -- "$out"
app="$out/$app_id"
mkdir -p -- "$app"/{launcher,data/config,data/tls,data/models,data/launcher} "$app/$runtime"
for dir in "$app"/data/{config,tls,models,launcher}; do : > "$dir/.gitkeep"; done
printf 'id: %s\nname: %s\n' "$store_id" "$name" > "$out/umbrel-app-store.yml"
for file in umbrel-app.yml docker-compose.yml; do
 sed -e "s/@APP_ID@/$app_id/g" -e "s/@VERSION@/$version/g" -e "s/@SOURCE_COMMIT@/$pin/g" -e "s|@RUNTIME_DIR@|$runtime|g" "umbrel/store-package/$file.in" > "$app/$file"
done
cp -- umbrel/store-package/Launcher.Dockerfile "$app/launcher/Dockerfile"
cp -- umbrel/store-package/launcher.mjs "$app/launcher/server.mjs"
git show "$pin:public/icon-192.png" > "$app/launcher/icon.png"
cp -- "$app/launcher/icon.png" "$app/icon.png"
git archive "$pin" -- .dockerignore .env.lan.example Dockerfile LICENSE NOTICE package.json package-lock.json public serve.js speech src umbrel-launcher.js | tar -xf - -C "$app/$runtime"
# Pin only the base-image references; app sources and lockfile are unchanged.
sed -i 's|^FROM node:24-alpine AS build$|FROM node:24-alpine@sha256:deb5d6677935319519001805859a80efb24b45a7e9e291f574809f3b938eba6f AS build|; s|^FROM node:24-bookworm-slim$|FROM node:24-bookworm-slim@sha256:115c0283a4266dd3efe6c0cd3841738842d8fd66fb8b4fd2eebbaee2ff7d27b8|' "$app/$runtime/Dockerfile"
[[ $(grep -c '^FROM node:.*@sha256:' "$app/$runtime/Dockerfile") == 2 ]]
printf '%s\n' "$pin" > "$app/SOURCE_COMMIT"
cp -- umbrel/store-package/SETUP.md "$app/SETUP.md"
printf 'Generated %s with source %s. Nothing was uploaded or started.\n' "$app_id" "$pin"
