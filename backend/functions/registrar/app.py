# backend/functions/registrar/app.py
import json
import os
import uuid
from datetime import datetime, timezone
from decimal import Decimal

import boto3

tabla = boto3.resource("dynamodb").Table(os.environ["TABLA_RESPUESTAS"])

MATERIAS = {
    "matematica", "lengua", "ciencias", "geografia",
    "ingles", "musica", "tecnologia", "artistica",
}
NIVELES = {"5", "6", "7"}
COMUNAS = {str(i) for i in range(1, 16)} | {"sin-comuna"}

HEADERS = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
}


def _resp(status, body):
    return {"statusCode": status, "headers": HEADERS, "body": json.dumps(body, ensure_ascii=False)}


def _validar(body):
    errores = []

    materia = str(body.get("materia", "")).strip().lower()
    if materia not in MATERIAS:
        errores.append(f"materia inválida: '{materia}'")

    nivel = str(body.get("nivel", "")).strip()
    if nivel not in NIVELES:
        errores.append(f"nivel inválido: '{nivel}' (usar 5, 6 o 7)")

    comuna = str(body.get("comuna") or "sin-comuna").strip()
    if comuna not in COMUNAS:
        errores.append(f"comuna inválida: '{comuna}'")

    contenido = str(body.get("contenido", "")).strip()[:100]
    if not contenido:
        errores.append("falta contenido")

    correcto = body.get("correcto")
    if not isinstance(correcto, bool):
        errores.append("correcto debe ser true o false")

    tiempo = body.get("tiempoRespuesta")
    if isinstance(tiempo, bool) or not isinstance(tiempo, (int, float)) or not 0 <= tiempo <= 3600:
        errores.append("tiempoRespuesta debe ser un número entre 0 y 3600 (segundos)")

    datos = {
        "materia": materia,
        "nivel": nivel,
        "comuna": comuna,
        "contenido": contenido,
        "juego": str(body.get("juego", "")).strip()[:60],
        "correcto": correcto,
        "tiempoRespuesta": tiempo,
    }
    return errores, datos


def handler(event, context):
    try:
        body = json.loads(event.get("body") or "{}")
        if not isinstance(body, dict):
            raise ValueError
    except (json.JSONDecodeError, ValueError):
        return _resp(400, {"error": "El cuerpo debe ser un objeto JSON"})

    errores, d = _validar(body)
    if errores:
        return _resp(400, {"error": "Datos inválidos", "errores": errores})

    ahora = datetime.now(timezone.utc).isoformat(timespec="milliseconds")
    item = {
        "pk": f"{d['materia']}#{d['nivel']}",
        "sk": f"{ahora}#{uuid.uuid4().hex[:8]}",
        "materia": d["materia"],
        "nivel": d["nivel"],
        "comuna": d["comuna"],
        "contenido": d["contenido"],
        "juego": d["juego"],
        "correcto": d["correcto"],
        # DynamoDB no acepta float: se guarda como Decimal
        "tiempoRespuesta": Decimal(str(round(float(d["tiempoRespuesta"]), 2))),
        "creadoEn": ahora,
    }

    tabla.put_item(Item=item)
    return _resp(201, {"ok": True, "id": item["sk"]})
