# ia/informe/app.py
"""POST /informe: informe pedagógico con IA.

Orden de intentos:
  1. Amazon Bedrock (Nova Lite), el modelo principal.
  2. Google Gemini por API directa, si Bedrock falla (por ejemplo la cuota
     diaria en 0 de una cuenta nueva: ThrottlingException).
  3. Un informe armado con una plantilla a partir de los mismos datos, para
     que el panel nunca quede sin respuesta.

La API key de Gemini llega por variable de entorno (parámetro GeminiApiKey
del template), nunca escrita en el código.
"""
import json
import logging
import os
import urllib.error
import urllib.request

import boto3
from botocore.config import Config

log = logging.getLogger()
log.setLevel(logging.INFO)

MODEL_ID = os.environ.get("MODEL_ID", "us.amazon.nova-lite-v1:0")
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "").strip()
GEMINI_MODEL = os.environ.get("GEMINI_MODEL", "gemini-flash-latest").strip()
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent"

# Sin reintentos: si la cuota diaria está en 0, reintentar solo hace esperar.
bedrock = boto3.client(
    "bedrock-runtime",
    config=Config(connect_timeout=5, read_timeout=25, retries={"total_max_attempts": 1}),
)

HEADERS = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
}

NOMBRES_MATERIA = {
    "matematica": "Matemática", "lengua": "Lengua", "ciencias": "Ciencias",
    "geografia": "Geografía", "ingles": "Inglés", "musica": "Música",
    "tecnologia": "Tecnología", "artistica": "Artística",
}

SYSTEM_PROMPT = (
    "Sos un asesor pedagógico que trabaja con escuelas primarias de la Ciudad de "
    "Buenos Aires. Escribís en español rioplatense, con tono profesional y cálido, "
    "para autoridades y docentes. Usás solo los datos que te dan: no inventás cifras."
)


def _resp(status, body):
    return {"statusCode": status, "headers": HEADERS, "body": json.dumps(body, ensure_ascii=False)}


def _num(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return 0.0


def _nombre_comuna(c):
    return "Sin comuna asignada" if c in ("", "sin-comuna", None) else f"Comuna {c}"


def _validar(body):
    errores = []
    materia = str(body.get("materia", "")).strip().lower()
    nivel = str(body.get("nivel", "")).strip()
    por_comuna = body.get("porComuna")
    if not materia:
        errores.append("falta materia")
    if not nivel:
        errores.append("falta nivel")
    if not isinstance(por_comuna, list) or not por_comuna:
        errores.append("porComuna tiene que ser una lista con al menos una comuna")
    elif not all(isinstance(f, dict) for f in por_comuna):
        errores.append("cada elemento de porComuna tiene que ser un objeto")
    return materia, nivel, por_comuna, errores


def _armar_prompt(materia, nivel, por_comuna):
    lineas = [
        f"- {_nombre_comuna(f.get('comuna'))}: {_num(f.get('pctAciertos')):g}% de aciertos "
        f"en {int(_num(f.get('respuestas')))} respuestas, "
        f"tiempo promedio {_num(f.get('tiempoPromedio')):g} s"
        for f in por_comuna
    ]
    nivel_txt = "todos los grados (5º a 7º)" if nivel == "todos" else f"{nivel}º grado"
    return (
        f"Materia: {NOMBRES_MATERIA.get(materia, materia.capitalize())}\n"
        f"Nivel: {nivel_txt}\n"
        "Resultados de los juegos didácticos por comuna:\n"
        + "\n".join(lineas)
        + "\n\nRedactá un informe breve (máximo 220 palabras) que empiece con "
        "'Estimadas autoridades y docentes:', identifique la comuna que más necesita "
        "refuerzo, proponga UNA estrategia didáctica concreta y cierre con una frase de "
        "compromiso conjunto. Escribí en párrafos, sin viñetas ni títulos."
    )


def _con_bedrock(prompt):
    r = bedrock.converse(
        modelId=MODEL_ID,
        system=[{"text": SYSTEM_PROMPT}],
        messages=[{"role": "user", "content": [{"text": prompt}]}],
        inferenceConfig={"maxTokens": 700, "temperature": 0.4},
    )
    texto = "".join(b.get("text", "") for b in r["output"]["message"]["content"]).strip()
    if not texto:
        raise RuntimeError("Bedrock devolvió una respuesta vacía")
    return texto


def _con_gemini(prompt):
    if not GEMINI_API_KEY:
        raise RuntimeError("GEMINI_API_KEY no está configurada")
    payload = {
        "systemInstruction": {"parts": [{"text": SYSTEM_PROMPT}]},
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        # Margen amplio: los modelos nuevos de Gemini "piensan" y eso consume tokens.
        "generationConfig": {"temperature": 0.4, "maxOutputTokens": 4096},
    }
    req = urllib.request.Request(
        GEMINI_URL.format(GEMINI_MODEL),
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "x-goog-api-key": GEMINI_API_KEY},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            data = json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        detalle = e.read().decode("utf-8", "replace")[:300]
        raise RuntimeError(f"Gemini HTTP {e.code}: {detalle}") from None

    partes = (data.get("candidates") or [{}])[0].get("content", {}).get("parts", [])
    texto = "".join(p.get("text", "") for p in partes if not p.get("thought")).strip()
    if not texto:
        raise RuntimeError(f"Gemini devolvió una respuesta vacía: {json.dumps(data)[:300]}")
    return texto


def _con_plantilla(materia, nivel, por_comuna):
    """Último recurso: informe armado con los datos, sin IA."""
    con_datos = [f for f in por_comuna if _num(f.get("respuestas")) > 0] or por_comuna
    peor = min(con_datos, key=lambda f: _num(f.get("pctAciertos")))
    mejor = max(con_datos, key=lambda f: _num(f.get("pctAciertos")))
    nombre_materia = NOMBRES_MATERIA.get(materia, materia.capitalize())
    nivel_txt = "de 5º a 7º grado" if nivel == "todos" else f"de {nivel}º grado"

    texto = (
        "Estimadas autoridades y docentes:\n\n"
        f"Los juegos didácticos de {nombre_materia} {nivel_txt} muestran que "
        f"{_nombre_comuna(peor.get('comuna'))} es la que más necesita refuerzo, con "
        f"{_num(peor.get('pctAciertos')):g}% de aciertos en {int(_num(peor.get('respuestas')))} "
        f"respuestas y un tiempo promedio de {_num(peor.get('tiempoPromedio')):g} segundos."
    )
    if mejor is not peor:
        texto += (
            f" En contraste, {_nombre_comuna(mejor.get('comuna'))} alcanza "
            f"{_num(mejor.get('pctAciertos')):g}% de aciertos."
        )
    texto += (
        "\n\nProponemos trabajar esos contenidos en pequeños grupos con material concreto y "
        "repetir el juego al cabo de dos semanas para medir el avance.\n\n"
        "Sigamos acompañando juntos a cada estudiante para que nadie se quede atrás."
    )
    return texto


def handler(event, context):
    try:
        body = json.loads(event.get("body") or "{}")
    except json.JSONDecodeError:
        return _resp(400, {"error": "El cuerpo no es JSON válido"})
    if not isinstance(body, dict):
        return _resp(400, {"error": "El cuerpo tiene que ser un objeto JSON"})

    materia, nivel, por_comuna, errores = _validar(body)
    if errores:
        return _resp(400, {"error": "Datos inválidos", "errores": errores})

    prompt = _armar_prompt(materia, nivel, por_comuna)

    try:
        return _resp(200, {"informe": _con_bedrock(prompt), "modelo": MODEL_ID, "proveedor": "bedrock"})
    except Exception as e:  # noqa: BLE001 - cualquier falla pasa al respaldo
        log.warning("Bedrock falló, pruebo Gemini: %s: %s", type(e).__name__, e)

    try:
        return _resp(200, {"informe": _con_gemini(prompt), "modelo": GEMINI_MODEL, "proveedor": "gemini"})
    except Exception as e:  # noqa: BLE001
        log.warning("Gemini falló, uso la plantilla: %s: %s", type(e).__name__, e)

    return _resp(200, {
        "informe": _con_plantilla(materia, nivel, por_comuna),
        "modelo": "plantilla",
        "proveedor": "plantilla",
    })
