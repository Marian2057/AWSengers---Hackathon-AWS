# backend/functions/metricas/app.py
import json
import os
from collections import defaultdict
from decimal import Decimal

import boto3
from boto3.dynamodb.conditions import Key

tabla = boto3.resource("dynamodb").Table(os.environ["TABLA_RESPUESTAS"])

NIVELES = ["5", "6", "7"]
HEADERS = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
}


def _json_default(o):
    if isinstance(o, Decimal):
        return float(o)
    raise TypeError(f"No serializable: {type(o)}")


def _resp(status, body):
    return {
        "statusCode": status,
        "headers": HEADERS,
        "body": json.dumps(body, default=_json_default, ensure_ascii=False),
    }


def _consultar_particion(pk):
    """Trae todos los ítems de una partición, paginando."""
    items = []
    kwargs = {"KeyConditionExpression": Key("pk").eq(pk)}
    while True:
        r = tabla.query(**kwargs)
        items.extend(r.get("Items", []))
        if "LastEvaluatedKey" not in r:
            return items
        kwargs["ExclusiveStartKey"] = r["LastEvaluatedKey"]


def _resumir(respuestas, aciertos, tiempo_total):
    return {
        "respuestas": respuestas,
        "aciertos": aciertos,
        "pctAciertos": round(100 * aciertos / respuestas, 1) if respuestas else 0,
        "tiempoPromedio": round(tiempo_total / respuestas, 1) if respuestas else 0,
    }


def _orden_comuna(c):
    return (0, 0) if c == "sin-comuna" else (1, int(c)) if c.isdigit() else (2, 0)


def handler(event, context):
    qs = event.get("queryStringParameters") or {}
    materia = (qs.get("materia") or "").strip().lower()
    nivel = (qs.get("nivel") or "").strip()
    comuna = (qs.get("comuna") or "").strip()

    if not materia:
        return _resp(400, {"error": "Falta el parámetro materia"})

    niveles = [nivel] if nivel in NIVELES else NIVELES

    items = []
    for n in niveles:
        items.extend(_consultar_particion(f"{materia}#{n}"))

    if comuna:
        items = [i for i in items if i.get("comuna") == comuna]

    grupos = defaultdict(lambda: {"respuestas": 0, "aciertos": 0, "tiempo": 0.0})
    for i in items:
        g = grupos[i.get("comuna", "sin-comuna")]
        g["respuestas"] += 1
        g["aciertos"] += 1 if i.get("correcto") else 0
        g["tiempo"] += float(i.get("tiempoRespuesta", 0))

    por_comuna = [
        {"comuna": c, **_resumir(g["respuestas"], g["aciertos"], g["tiempo"])}
        for c, g in sorted(grupos.items(), key=lambda kv: _orden_comuna(kv[0]))
    ]

    total = _resumir(
        sum(g["respuestas"] for g in grupos.values()),
        sum(g["aciertos"] for g in grupos.values()),
        sum(g["tiempo"] for g in grupos.values()),
    )

    return _resp(200, {
        "materia": materia,
        "nivel": nivel if nivel in NIVELES else "todos",
        "comuna": comuna or "todas",
        "porComuna": por_comuna,
        "total": total,
    })
