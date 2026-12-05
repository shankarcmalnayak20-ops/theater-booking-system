#!/bin/bash
# Starts MySQL (docker) and the Spring Boot app on :8080. Safe to re-run.
cd /app
docker compose up -d mysql
until docker compose exec -T mysql mysqladmin ping -h localhost -pShankar@180 --silent 2>/dev/null; do sleep 2; done
curl -fs http://localhost:8080/ >/dev/null && exit 0
export PATH=/root/.local/share/mise/shims:$PATH
setsid -f mvn -q spring-boot:run >/var/log/dev.log 2>&1
