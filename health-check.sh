#!/bin/bash
# Check the gateway and all eight application services locally.
# Usage: ./health-check.sh

echo "ServiceOS health check — $(date)"
echo ""
printf "%-5s  %-20s  %s\n" "Port" "Service" "Status"
printf "%-5s  %-20s  %s\n" "----" "--------------------" "------"

# Match the server ports in each service's application.yml.
entries=(
  "8080:api-gateway"
  "8081:auth-service"
  "8082:job-service"
  "8083:parts-service"
  "8084:customer-service"
  "8085:technician-service"
  "8086:notification-service"
  "8087:payment-service"
  "8088:analytics-service"
)

command -v python3 >/dev/null || { echo "python3 is required to parse health responses" >&2; exit 1; }
up=0
down=0
for entry in "${entries[@]}"; do
  port="${entry%%:*}"
  name="${entry##*:}"
  if ! resp=$(curl -fs --max-time 3 "http://127.0.0.1:${port}/actuator/health"); then
    status="HTTP or connection error"
    down=$((down+1))
  elif ! status=$(printf '%s' "$resp" | python3 -c '
import json, sys
status = json.load(sys.stdin)["status"]
if not isinstance(status, str) or not status.isidentifier():
    sys.exit(1)
print(status)' 2>/dev/null); then
    status="INVALID RESPONSE"
    down=$((down+1))
  elif [ "$status" = "UP" ]; then
    up=$((up+1))
  else
    down=$((down+1))
  fi
  printf "%-5s  %-20s  %s\n" "$port" "$name" "$status"
done

echo ""
echo "Summary: ${up} UP / ${down} not-UP (of ${#entries[@]})"
[ "$down" -eq 0 ] && exit 0 || exit 1
