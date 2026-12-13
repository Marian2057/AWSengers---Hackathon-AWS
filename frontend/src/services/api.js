// frontend/src/services/api.js
const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const USAR_MOCKS = !API_URL;

if (USAR_MOCKS) {
  console.info("[api] Sin VITE_API_URL: usando datos simulados");
}

/** "Matemática" -> "matematica" */
export const normalizar = (texto) =>
  String(texto ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase();

/** "5to grado" -> "5" */
export const nivelACodigo = (nivel) => String(nivel ?? "").match(/[5-7]/)?.[0] ?? "";

async function llamar(ruta, opciones = {}) {
  const res = await fetch(`${API_URL}${ruta}`, {
    headers: { "Content-Type": "application/json" },
    ...opciones,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detalle = data.errores ? `: ${data.errores.join(", ")}` : "";
    throw new Error((data.error || `Error ${res.status}`) + detalle);
  }
  return data;
}

/* ---------- Endpoints ---------- */

export async function registrarRespuesta({
  materia, nivel, contenido, juego, correcto, tiempoRespuesta, comuna,
}) {
  const payload = {
    materia: normalizar(materia),
    nivel: nivelACodigo(nivel),
    contenido: String(contenido ?? ""),
    juego: String(juego ?? ""),
    correcto: Boolean(correcto),
    tiempoRespuesta: Number(tiempoRespuesta) || 0,
    comuna: comuna ? String(comuna) : "sin-comuna",
  };

  if (USAR_MOCKS) {
    console.info("[mock] registrarRespuesta", payload);
    return { ok: true, id: `mock-${Date.now()}` };
  }
  return llamar("/respuestas", { method: "POST", body: JSON.stringify(payload) });
}

export async function obtenerMetricas({ materia, nivel, comuna } = {}) {
  const params = new URLSearchParams({ materia: normalizar(materia) });
  const codNivel = nivelACodigo(nivel);
  if (codNivel) params.set("nivel", codNivel);
  if (comuna) params.set("comuna", String(comuna));

  if (USAR_MOCKS) return mockMetricas(normalizar(materia), codNivel, comuna);
  return llamar(`/metricas?${params}`);
}

export async function generarInforme({ materia, nivel, porComuna }) {
  const payload = { materia: normalizar(materia), nivel: nivelACodigo(nivel), porComuna };

  if (USAR_MOCKS) {
    await new Promise((r) => setTimeout(r, 800));
    return {
      informe:
        "Estimadas autoridades y docentes:\n\n(Informe simulado) La comuna con menor " +
        "porcentaje de aciertos necesita refuerzo prioritario...",
      modelo: "mock",
    };
  }
  return llamar("/informe", { method: "POST", body: JSON.stringify(payload) });
}

/* ---------- Mocks ---------- */

const MOCK_BASE = [
  { comuna: "sin-comuna", respuestas: 120, aciertos: 56, tiempoTotal: 1680 },
  { comuna: "1", respuestas: 40, aciertos: 10, tiempoTotal: 720 },
  { comuna: "6", respuestas: 55, aciertos: 33, tiempoTotal: 660 },
  { comuna: "7", respuestas: 48, aciertos: 24, tiempoTotal: 624 },
  { comuna: "9", respuestas: 62, aciertos: 37, tiempoTotal: 744 },
  { comuna: "10", respuestas: 51, aciertos: 28, tiempoTotal: 663 },
  { comuna: "12", respuestas: 44, aciertos: 26, tiempoTotal: 528 },
];

function mockMetricas(materia, nivel, comuna) {
  const filas = MOCK_BASE
    .filter((f) => !comuna || f.comuna === String(comuna))
    .map((f) => ({
      comuna: f.comuna,
      respuestas: f.respuestas,
      aciertos: f.aciertos,
      pctAciertos: Math.round((1000 * f.aciertos) / f.respuestas) / 10,
      tiempoPromedio: Math.round((10 * f.tiempoTotal) / f.respuestas) / 10,
    }));

  const respuestas = filas.reduce((s, f) => s + f.respuestas, 0);
  const aciertos = filas.reduce((s, f) => s + f.aciertos, 0);
  const tiempo = filas.reduce((s, f) => s + f.tiempoPromedio * f.respuestas, 0);

  return Promise.resolve({
    materia,
    nivel: nivel || "todos",
    comuna: comuna ? String(comuna) : "todas",
    porComuna: filas,
    total: {
      respuestas,
      aciertos,
      pctAciertos: respuestas ? Math.round((1000 * aciertos) / respuestas) / 10 : 0,
      tiempoPromedio: respuestas ? Math.round((10 * tiempo) / respuestas) / 10 : 0,
    },
  });
}
