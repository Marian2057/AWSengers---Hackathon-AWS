#!/usr/bin/env bash
# scripts/probar-api.sh  — Uso: ./scripts/probar-api.sh https://xxxx.execute-api.us-east-1.amazonaws.com/Prod
set -euo pipefail
API="${1:?Pasá la URL base de la API}"
API="${API%/}"

echo "== 1. Respuesta válida (espera 201) =="
curl -s -w "\nHTTP %{http_code}\n" -X POST "$API/respuestas" \
  -H "Content-Type: application/json" \
  -d '{"materia":"matematica","nivel":"5","contenido":"fracciones","juego":"Misión Fracciones","correcto":true,"tiempoRespuesta":12.4,"comuna":"1"}'

echo "== 2. Respuesta inválida (espera 400) =="
curl -s -w "\nHTTP %{http_code}\n" -X POST "$API/respuestas" \
  -H "Content-Type: application/json" \
  -d '{"materia":"astrologia","nivel":"9","correcto":"si"}'

echo "== 3. Métricas de matemática (espera 200) =="
curl -s -w "\nHTTP %{http_code}\n" "$API/metricas?materia=matematica"

echo "== 4. Métricas filtradas por nivel y comuna =="
curl -s -w "\nHTTP %{http_code}\n" "$API/metricas?materia=matematica&nivel=5&comuna=1"

echo "== 5. Informe con Bedrock (espera 200) =="
curl -s -w "\nHTTP %{http_code}\n" -X POST "$API/informe" \
  -H "Content-Type: application/json" \
  -d '{"materia":"matematica","nivel":"5","porComuna":[{"comuna":"1","respuestas":40,"aciertos":10,"pctAciertos":25,"tiempoPromedio":18},{"comuna":"9","respuestas":62,"aciertos":37,"pctAciertos":59.7,"tiempoPromedio":12}]}'
