#!/usr/bin/env python3
# scripts/seed_datos.py
# Uso: python3 scripts/seed_datos.py https://xxxx.execute-api.us-east-1.amazonaws.com/Prod 300
import json
import random
import sys
import urllib.error
import urllib.request

if len(sys.argv) < 2:
    sys.exit("Uso: python3 scripts/seed_datos.py <URL_API> [cantidad]")

API = sys.argv[1].rstrip("/")
CANTIDAD = int(sys.argv[2]) if len(sys.argv) > 2 else 300

JUEGOS = {
    "matematica": [("Misión Fracciones", "5", "fracciones"),
                   ("Laboratorio de Porcentajes", "6", "porcentajes"),
                   ("Código Matemático", "7", "geometría")],
    "lengua": [("Detective de Palabras", "5", "ortografía"),
               ("Ordená la Historia", "6", "comprensión lectora"),
               ("Taller de Textos", "7", "tipos textuales")],
    "ciencias": [("Ciclo del Agua", "5", "ciclo del agua"),
                 ("Cuerpo Humano", "6", "sistemas del cuerpo"),
                 ("Energía en Acción", "7", "energía")],
}

# Probabilidad de acierto por comuna: algunas más bajas para que el panel muestre contrastes
PROB_ACIERTO = {"sin-comuna": 0.47, "1": 0.28, "4": 0.40, "6": 0.60, "7": 0.50,
                "9": 0.60, "10": 0.55, "12": 0.62, "14": 0.66}
COMUNAS = list(PROB_ACIERTO)
PESOS = [6, 3, 2, 3, 3, 3, 3, 2, 2]  # "sin-comuna" es la más frecuente

random.seed(42)
ok = errores = 0

for n in range(1, CANTIDAD + 1):
    materia = random.choice(list(JUEGOS))
    juego, nivel, contenido = random.choice(JUEGOS[materia])
    comuna = random.choices(COMUNAS, weights=PESOS)[0]
    correcto = random.random() < PROB_ACIERTO[comuna]
    tiempo = round(random.uniform(5, 25) * (1.0 if correcto else 1.3), 1)

    payload = {"materia": materia, "nivel": nivel, "contenido": contenido, "juego": juego,
               "correcto": correcto, "tiempoRespuesta": tiempo, "comuna": comuna}

    req = urllib.request.Request(
        f"{API}/respuestas",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as r:
            ok += r.status == 201
    except urllib.error.HTTPError as e:
        errores += 1
        print(f"[{n}] HTTP {e.code}: {e.read().decode('utf-8')[:200]}")
    except urllib.error.URLError as e:
        sys.exit(f"No se pudo conectar con la API: {e.reason}")

    if n % 50 == 0:
        print(f"{n}/{CANTIDAD} enviadas")

print(f"Listo: {ok} cargadas, {errores} con error")