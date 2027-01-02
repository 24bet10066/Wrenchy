#!/usr/bin/env bash
# Run only in the isolated GitHub Actions stack, never against a shop database.
set -euo pipefail
[[ ${GITHUB_ACTIONS:-} == true && ${COMPOSE_PROJECT_NAME:-} == wrenchycheck ]]
[[ $1 =~ ^[0-9a-f-]{36}$ ]]
sql() {
  docker compose exec -T postgres psql -X -qAt -v ON_ERROR_STOP=1 -U postgres -d "$1" -c "$2"
}
tech=$(docker compose port technician-service 8085)
parts=$(docker compose port parts-service 8083)
[[ $tech == 127.0.0.1:* && $parts == 127.0.0.1:* ]]
sql serviceos_technicians "
  INSERT INTO technicians (id,name,phone,type,status,skills,approved) VALUES
  (gen_random_uuid(),'Eligible','9000000001','HIRED','ACTIVE','[\"AC\"]',true),
  (gen_random_uuid(),'Suspended','9000000002','HIRED','SUSPENDED','[\"AC\"]',true),
  (gen_random_uuid(),'Pending','9000000003','HIRED','ACTIVE','[\"AC\"]',false),
  (gen_random_uuid(),'Other skill','9000000004','HIRED','ACTIVE','[\"RO\"]',true)"
check_dispatch() {
  curl -fsS --max-time 20 "http://$tech/internal/technicians/available?applianceType=AC" |
    jq -e 'map(.name) == ["Eligible"]'
}
check_dispatch
echo 'PASS only the approved active technician with the requested skill is returned'

part=$(sql serviceos_parts "
  INSERT INTO spare_parts (name,sku,buy_price,sell_price,internal_price,current_stock)
    VALUES ('Compressor','AC-CI',250,400,315.25,1) RETURNING id")
[[ $part =~ ^[0-9a-f-]{36}$ ]]
second=$(sql serviceos_parts 'SELECT gen_random_uuid()')
reserve() {
  curl -sS --max-time 60 -o /dev/null -w '%{http_code}\n' \
    -H 'Content-Type: application/json' "http://$parts/internal/parts/reserve" \
    -d "$(jq -nc --arg p "$part" --arg j "$1" '{partId:$p,jobId:$j,quantity:1}')"
}
reserve "$1" > "$RUNNER_TEMP/first.code" &
first_pid=$!
reserve "$second" > "$RUNNER_TEMP/second.code" &
second_pid=$!
wait "$first_pid"
wait "$second_pid"
codes=$(sort "$RUNNER_TEMP/first.code" "$RUNNER_TEMP/second.code" | paste -sd, -)
echo "Two requests for one unit returned $codes"
[[ "$codes" == 200,422 ]]
check_stock() {
  sql serviceos_parts "
    SELECT p.current_stock, count(m.id), sum(m.quantity), sum(m.total_value)
    FROM spare_parts p LEFT JOIN inventory_movements m ON m.part_id=p.id
    WHERE p.id='$part' AND m.movement_type='JOB_USE' GROUP BY p.current_stock" |
    grep -Fx '0|1|-1|315.25'
}
check_stock
docker compose up -d --wait --wait-timeout 200 --force-recreate --no-deps parts-service technician-service
tech=$(docker compose port technician-service 8085)
[[ $tech == 127.0.0.1:* ]]
check_dispatch
check_stock
echo 'PASS dispatch eligibility and a single stock deduction survived service replacement'
