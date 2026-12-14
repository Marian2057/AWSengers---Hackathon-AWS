# Contrato de la API — AprendArg

URL base: `https://<id>.execute-api.us-east-1.amazonaws.com/Prod`
Formato: JSON en UTF-8. Errores: `{"error": "mensaje", "errores": ["detalle"]}`.

## POST /respuestas
Registra una respuesta anónima de un juego.

Request:
```json
{
  "materia": "matematica",
  "nivel": "5",
  "contenido": "fracciones",
  "juego": "Misión Fracciones",
  "correcto": true,
  "tiempoRespuesta": 12.4,
  "comuna": "1"
}
```
Respuestas: `201 {"ok": true, "id": "..."}` · `400` datos inválidos.

## GET /metricas?materia=&nivel=&comuna=
`materia` obligatorio. `nivel` (5, 6, 7) y `comuna` (1–15 o sin-comuna) opcionales.

Response 200:
```json
{
  "materia": "matematica",
  "nivel": "todos",
  "comuna": "todas",
  "porComuna": [
    {"comuna": "1", "respuestas": 40, "aciertos": 10, "pctAciertos": 25.0, "tiempoPromedio": 18.0}
  ],
  "total": {"respuestas": 40, "aciertos": 10, "pctAciertos": 25.0, "tiempoPromedio": 18.0}
}
```

## POST /informe
Genera el informe pedagógico con Amazon Bedrock.

Request: `{"materia": "matematica", "nivel": "5", "porComuna": [ ...igual que en /metricas... ]}`
Response 200: `{"informe": "Estimadas autoridades y docentes: ...", "modelo": "...", "proveedor": "bedrock"}`
`proveedor` dice quién lo escribió: `bedrock` (Nova Lite), `gemini` (respaldo si Bedrock falla) o `plantilla` (último recurso, sin IA). Siempre responde 200 si los datos son válidos.
Errores: `400` datos inválidos.

## POST /refuerzos  (Día 3)
Request: `{"materia": "matematica", "nivel": "5", "comuna": "1", "contenido": "fracciones"}`
Response 200: juego con el formato de `ia/refuerzo-ejemplo.json`.

## POST /export  (Día 3)
Response 200: `{"url": "https://...s3...", "venceEn": 300}`

> Cualquier cambio en este archivo necesita la aprobación de los cuatro integrantes.