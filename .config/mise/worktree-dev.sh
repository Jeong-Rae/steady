#!/usr/bin/env bash
set -euo pipefail

cd -- "$(dirname -- "${BASH_SOURCE[0]}")/../.."

publish_port() (
  local port=$1
  : "${CODESPACE_NAME:?Run this command inside the target Codespace}"
  port_registered() {
    gh codespace ports --codespace "$CODESPACE_NAME" --json sourcePort \
      --jq ".[] | select(.sourcePort == $port) | .sourcePort"
  }

  registered_port=$(port_registered)
  if [[ -z $registered_port ]]; then
    # Port 0 lets gh choose a local port without conflicting with the dev server.
    gh codespace ports forward --codespace "$CODESPACE_NAME" "$port:0" &
    forward_pid=$!
    trap 'kill "$forward_pid" 2>/dev/null || true; wait "$forward_pid" 2>/dev/null || true' EXIT
    trap 'exit 130' INT
    trap 'exit 143' TERM

    deadline=$((SECONDS + 30))
    while [[ -z $registered_port ]] && (( SECONDS < deadline )); do
      if ! kill -0 "$forward_pid" 2>/dev/null; then
        wait "$forward_pid"
        break
      fi
      sleep 1
      registered_port=$(port_registered)
    done
    if [[ -z $registered_port ]]; then
      printf 'Codespaces port %s was not registered\n' "$port" >&2
      exit 1
    fi
  fi

  gh codespace ports visibility --codespace "$CODESPACE_NAME" "$port:public"
)

if (( $# < 2 )) || [[ $1 != frontend && $1 != backend ]]; then
  printf 'Use mise run worktree:fe or worktree:be with a Change ID\n' >&2
  exit 2
fi
if [[ $OSTYPE != linux* ]]; then
  printf 'Worktree development tasks require Linux\n' >&2
  exit 1
fi
service=$1
change=$2
backend=${3:-shared}
if [[ ! $change =~ ^std-(0|[1-9][0-9]{0,4})$ ]] || (( BASH_REMATCH[1] > 15535 )); then
  printf 'Expected a Change ID between std-0 and std-15535\n' >&2
  exit 2
fi
number=${BASH_REMATCH[1]}
worktree="$PWD/.worktree/$change"
if ! git worktree list --porcelain | grep -Fx "worktree $worktree" >/dev/null || [[ ! -d $worktree ]]; then
  printf 'Git worktree not found: %s\n' "$worktree" >&2
  exit 1
fi
cd -- "$worktree"

app_port=$((10000 + number))
engine_port=$((30000 + number))
command=(./mise -E local run "$service:dev")
if [[ $service == backend || $backend == worktree ]] &&
  ! grep -qF STEADY_DEV_ENGINE_PORT apps/backend/engine/build.gradle; then
  printf 'Update %s with the worktree backend port settings\n' "$change" >&2
  exit 1
fi

if [[ $service == frontend ]]; then
  port=$((50000 + number))
  ports=("$port")
  api_port=8080
  if [[ $backend == worktree ]]; then api_port=$app_port; fi
  export STEADY_DEV_API_URL="http://127.0.0.1:$api_port"
  if [[ ! -f .config/mise/local.toml ]]; then
    command=(./mise -E local-dev run local:frontend)
  fi
  command+=(--port "$port" --strictPort)
else
  port=$app_port
  ports=("$app_port" "$engine_port")
  export SERVER_PORT="$app_port" STEADY_DEV_ENGINE_PORT="$engine_port" ENGINE_URL="http://127.0.0.1:$engine_port"
fi

for listen_port in "${ports[@]}"; do
  if ( : > "/dev/tcp/127.0.0.1/$listen_port" ) 2>/dev/null; then
    printf 'Port %s is already in use\n' "$listen_port" >&2
    exit 1
  fi
done
if [[ ${CODESPACES:-} != true ]]; then
  exec "${command[@]}"
fi

: "${CODESPACE_NAME:?Run this command inside the target Codespace}"
host="$CODESPACE_NAME-$port.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-app.github.dev}"
if [[ $service == frontend ]]; then export __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS="$host"; fi
setsid "${command[@]}" &
dev_pid=$!
trap 'pkill -TERM -s "$dev_pid" 2>/dev/null || true; wait "$dev_pid" 2>/dev/null || true' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

deadline=$((SECONDS + 180))
for listen_port in "${ports[@]}"; do
  until curl --silent --max-time 1 --output /dev/null "http://127.0.0.1:$listen_port/"; do
    if ! kill -0 "$dev_pid" 2>/dev/null || (( SECONDS >= deadline )); then
      printf 'Dev server did not start on port %s\n' "$listen_port" >&2
      exit 1
    fi
    sleep 1
  done
done

publish_port "$port"
printf 'https://%s/\n' "$host"
wait "$dev_pid"
