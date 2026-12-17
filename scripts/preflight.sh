#!/usr/bin/env bash
# Intended for a first install on the Linux host. Read-only checks, including local Docker version and storage queries.
set -u
export LC_ALL=C
if (( $# > 1 )) || [[ ${1:-} == '--help' ]]; then
 printf 'Usage: bash scripts/preflight.sh [http-port]\nDefault app port: 8196. The Ollama port is fixed at 11435.\n'
 [[ $# == 1 && ${1:-} == '--help' ]]; exit $?
fi
port=${1-8196}
if [[ ! $port =~ ^[1-9][0-9]{0,4}$ ]] || (( port < 1024 || port > 65535 || port == 11435 )); then
 printf 'Choose an app port from 1024 to 65535, other than 11435.\n' >&2
 exit 2
fi
failed=0
if [[ $(uname -s) != Linux ]]; then printf 'Run this check on the Linux host that will run Jarvis.\n' >&2; exit 2; fi
case $(uname -m) in
 x86_64|amd64) printf 'CPU architecture: 64-bit x86.\n';;
 aarch64|arm64) printf 'CPU architecture: 64-bit ARM.\n';;
 *) printf 'Check needed: this setup expects a 64-bit x86 or ARM Linux host. Nothing was started or changed.\n' >&2; exit 2;;
esac
if compose_version=$(docker compose version --short 2>&1) && [[ -n $compose_version ]]; then
 printf 'Compose: Docker Compose command is available.\n'
 # Inspect context metadata locally; TCP and SSH daemon queries are out of scope.
 endpoint=''
 if [[ -n ${DOCKER_CONTEXT-} ]]; then
  endpoint=$(docker context inspect --format '{{.Endpoints.docker.Host}}' "$DOCKER_CONTEXT" 2>&1) || endpoint=''
 elif [[ -n ${DOCKER_HOST-} ]]; then
  endpoint=$DOCKER_HOST
 else
  endpoint=$(docker context inspect --format '{{.Endpoints.docker.Host}}' 2>&1) || endpoint=''
 fi
 if [[ $endpoint != unix:///* ]]; then
  printf 'Check needed: Docker must use a local Unix socket on this host. No daemon was queried.\n'
  failed=1
 elif [[ ! -S ${endpoint#unix://} ]]; then
  printf 'Check needed: the selected Docker Unix socket is unavailable. No daemon was queried.\n'
  failed=1
 elif ! daemon_os=$(timeout 8 env -u DOCKER_HOST -u DOCKER_CONTEXT docker --host "$endpoint" version --format '{{.Server.Os}}' 2>&1) || [[ $daemon_os != linux ]]; then
  printf 'Check needed: the local Linux Docker daemon did not answer from this shell. Check Docker status and your existing access.\n'
  failed=1
 else
  printf 'Docker: local Linux daemon answered a read-only version check.\n'
  docker_root=''
  if docker_info=$(timeout 8 env -u DOCKER_HOST -u DOCKER_CONTEXT docker --host "$endpoint" info --format '{{println .DockerRootDir}}{{println .OperatingSystem}}{{json .SecurityOptions}}' 2>&1); then
   mapfile -t fields <<< "$docker_info"
   if [[ ${#fields[@]} == 3 && -n ${fields[1]} && (${fields[2]} == \[*\] || ${fields[2]} == null) ]]; then
    docker_root=${fields[0]}
    if [[ ${fields[2]} =~ \"name=rootless(\"|,) ]]; then
     printf 'Check needed: rootless Docker detected. This install uses host networking, which needs separate verification on this daemon. Do not change Docker security settings for this check.\n'
     failed=1
    fi
    if [[ ${fields[1]} == 'Docker Desktop' ]]; then
     printf 'Check needed: Docker Desktop detected. This install needs the Umbrel Linux host; a Docker Desktop socket does not establish that network path.\n'
     failed=1
    fi
   fi
  fi
  if [[ -z $docker_root ]]; then
   printf 'Check needed: could not verify local Docker networking prerequisites.\n'
   failed=1
  fi
  if [[ $docker_root == /* ]] && usage=$(timeout 8 df -Pk -- "$docker_root" 2>&1); then
   docker_disk=$(awk 'NR==2 {print $4}' <<< "$usage")
  else
   docker_disk=''
  fi
  if [[ $docker_disk =~ ^[0-9]+$ ]]; then
   awk -v kib="$docker_disk" 'BEGIN {printf "Disk: %.1f GiB available on the Docker data filesystem.\n", kib/1048576}'
   if (( docker_disk < 6*1024*1024 )); then
    printf 'Caution: below 6 GiB free on the Docker data filesystem. Check space before building or downloading.\n'
   fi
  else
   printf 'Check needed: could not measure free space on the Docker data filesystem. Verify it on this host with existing authorized access.\n'
   failed=1
  fi
 fi
else
 printf 'Check needed: Docker Compose is unavailable from this shell.\n'
 failed=1
fi
for target in "$port" 11435; do
 if sockets=$(ss -H -ltn "sport = :$target" 2>&1); then
  if [[ -n $sockets ]]; then
   printf 'Blocked: TCP %s already has a listener. Do not stop or replace it.\n' "$target"
   failed=1
  else
   printf 'TCP %s: no listener observed right now.\n' "$target"
  fi
 else
  printf 'Check needed: could not verify TCP %s. Install or use the host ss command and retry.\n' "$target"
  failed=1
 fi
done
ram=$(awk '$1=="MemAvailable:" {print $2; exit}' /proc/meminfo)
if [[ $ram =~ ^[0-9]+$ ]]; then
 awk -v kib="$ram" 'BEGIN {printf "RAM: %.1f GiB available now.\n", kib/1048576}'
 if (( ram < 4*1024*1024 )); then
  printf 'Caution: below the 4 GiB available-RAM starting point for the 1.7B model. Do not stop other Umbrel apps to make room.\n'
 fi
else
 printf 'Check needed: available RAM could not be read. Use free -h on the host.\n'
 failed=1
fi
root=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
disk=''
if [[ -n $root ]] && usage=$(df -Pk -- "$root"); then disk=$(awk 'NR==2 {print $4}' <<< "$usage"); fi
if [[ $disk =~ ^[0-9]+$ ]]; then
 awk -v kib="$disk" 'BEGIN {printf "Disk: %.1f GiB available on the checkout filesystem.\n", kib/1048576}'
 if (( disk < 6*1024*1024 )); then
  printf 'Caution: below 6 GiB free on the checkout filesystem. Make room before downloading models.\n'
 fi
else
 printf 'Check needed: could not measure free space on the checkout filesystem.\n'
 failed=1
fi
if (( failed )); then
 printf 'Preflight has unresolved checks; nothing was started or changed.\n'
 exit 1
fi
printf 'Read-only preflight finished. This is not an install or a complete resource check.\n'
