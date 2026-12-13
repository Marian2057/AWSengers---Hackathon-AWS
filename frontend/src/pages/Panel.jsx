import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { COMUNAS, MATERIAS } from "../data/catalogo.js";
import { generarInforme, obtenerMetricas } from "../services/api.js";

const nombreComuna = (c) => (c === "sin-comuna" ? "Sin comuna" : `Comuna ${c}`);

export default function Panel() {
  const [materia, setMateria] = useState("matematica");
  const [nivel, setNivel] = useState("");
  const [comuna, setComuna] = useState("");
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [informe, setInforme] = useState("");
  const [generando, setGenerando] = useState(false);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    setError("");
    setInforme("");
    obtenerMetricas({ materia, nivel, comuna })
      .then((d) => { if (vigente) setDatos(d); })
      .catch((e) => { if (vigente) setError(e.message); })
      .finally(() => { if (vigente) setCargando(false); });
    return () => { vigente = false; };
  }, [materia, nivel, comuna]);

  const filas = (datos?.porComuna || []).map((f) => ({ ...f, nombre: nombreComuna(f.comuna) }));
  const peor = filas.length ? filas.reduce((a, b) => (b.pctAciertos < a.pctAciertos ? b : a)) : null;

  const pedirInforme = async () => {
    setGenerando(true);
    setInforme("");
    try {
      const r = await generarInforme({ materia, nivel, porComuna: datos.porComuna });
      setInforme(r.informe);
    } catch (e) {
      setInforme(`No se pudo generar el informe: ${e.message}`);
    } finally {
      setGenerando(false);
    }
  };

  return (
    <section>
      <h1>Panel para autoridades</h1>

      <div className="filtros">
        <label>Materia{" "}
          <select value={materia} onChange={(e) => setMateria(e.target.value)}>
            {Object.entries(MATERIAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>Nivel{" "}
          <select value={nivel} onChange={(e) => setNivel(e.target.value)}>
            <option value="">Todos</option>
            <option value="5">5º grado</option>
            <option value="6">6º grado</option>
            <option value="7">7º grado</option>
          </select>
        </label>
        <label>Comuna{" "}
          <select value={comuna} onChange={(e) => setComuna(e.target.value)}>
            <option value="">Todas</option>
            <option value="sin-comuna">Sin comuna</option>
            {COMUNAS.map((c) => <option key={c} value={c}>Comuna {c}</option>)}
          </select>
        </label>
      </div>

      {cargando && <p>Cargando…</p>}
      {error && <p className="error">{error}</p>}

      {!cargando && datos && (
        <>
          <div className="kpis">
            <div><strong>{datos.total.pctAciertos}%</strong><span>aciertos</span></div>
            <div><strong>{datos.total.respuestas}</strong><span>respuestas</span></div>
            <div><strong>{datos.total.tiempoPromedio} s</strong><span>tiempo promedio</span></div>
          </div>

          {filas.length === 0 ? (
            <p>Todavía no hay respuestas para estos filtros.</p>
          ) : (
            <div className="grafico">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={filas} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="nombre" />
                  <YAxis domain={[0, 100]} unit="%" />
                  <Tooltip formatter={(v) => [`${v}%`, "Aciertos"]} />
                  <Bar dataKey="pctAciertos" radius={[6, 6, 0, 0]}>
                    {filas.map((f) => (
                      <Cell key={f.comuna} fill={f.comuna === peor?.comuna ? "#d9534f" : "#2f7d5b"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              {peor && <p><strong>{peor.nombre}</strong> es la que más necesita refuerzo, con {peor.pctAciertos}% de aciertos.</p>}
            </div>
          )}

          <div className="informe">
            <div className="informe-cabecera">
              <h2>Informe pedagógico (Amazon Bedrock)</h2>
              <button className="boton" onClick={pedirInforme} disabled={generando || filas.length === 0}>
                {generando ? "Generando…" : "Generar informe con IA"}
              </button>
            </div>
            {informe && <p className="texto-informe">{informe}</p>}
          </div>
        </>
      )}
    </section>
  );
}
