#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
docker exec -i smart-returns-mysql mysql -ureturns_user -preturns_pass smart_returns < reset-demo.sql
echo "Demo data restored."
