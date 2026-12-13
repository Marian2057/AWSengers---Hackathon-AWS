import { useRef, useState } from "react";
import { COMUNAS, JUEGOS, MATERIAS } from "../data/catalogo.js";
import { registrarRespuesta } from "../services/api.js";

const leerComuna = () => {
  try { return localStorage.getItem("comuna") || ""; } catch { return ""; }
};
const guardarComuna = (c) => {
  try { localStorage.setItem("comuna", c); } catch { /* sin almacenamiento: no pasa nada */ }
};

export default function Jugar() {
  const [comuna, setComuna] = useState(leerComuna);
  const [juego, setJuego] = useState(null);

  const cambiarComuna = (c) => { setComuna(c); guardarComuna(c); };

  if (juego) {
    return <Partida juego={juego} comuna={comuna} onSalir={() => setJuego(null)} />;
  }

  return (
    <section>
      <h1>Elegí tu juego</h1>
      <p className="ayuda">Tus respuestas son anónimas: solo guardamos la comuna, nunca tu nombre.</p>

      <label className="campo">
        Comuna de tu escuela:{" "}
        <select value={comuna} onChange={(e) => cambiarComuna(e.target.value)}>
          <option value="">Prefiero no decir</option>
          {COMUNAS.map((c) => <option key={c} value={c}>Comuna {c}</option>)}
        </select>
      </label>

      {Object.entries(MATERIAS).map(([clave, nombre]) => (
        <div key={clave}>
          <h2>{nombre}</h2>
          <div className="grilla">
            {JUEGOS.filter((j) => j.materia === clave).map((j) => (
              <button key={j.id} className="tarjeta" onClick={() => setJuego(j)}>
                <small>{j.nivel}º grado · {j.contenido}</small>
                <strong>{j.titulo}</strong>
                <span>Jugar →</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function Partida({ juego, comuna, onSalir }) {
  const [indice, setIndice] = useState(0);
  const [elegida, setElegida] = useState(null);
  const [aciertos, setAciertos] = useState(0);
  const [error, setError] = useState("");
  const inicio = useRef(Date.now());

  const pregunta = juego.preguntas[indice];
  const terminado = indice >= juego.preguntas.length;

  const responder = async (opcion) => {
    if (elegida !== null) return;
    const correcto = opcion === pregunta.correcta;
    const segundos = Math.round((Date.now() - inicio.current) / 100) / 10;
    setElegida(opcion);
    if (correcto) setAciertos((a) => a + 1);
    try {
      await registrarRespuesta({
        materia: juego.materia,
        nivel: juego.nivel,
        contenido: juego.contenido,
        juego: juego.titulo,
        correcto,
        tiempoRespuesta: segundos,
        comuna,
      });
      setError("");
    } catch (e) {
      setError(`No se pudo guardar la respuesta (${e.message}). Podés seguir jugando.`);
    }
  };

  const siguiente = () => {
    setIndice((i) => i + 1);
    setElegida(null);
    inicio.current = Date.now();
  };

  if (terminado) {
    return (
      <section className="partida">
        <h1>¡Terminaste {juego.titulo}!</h1>
        <p className="puntaje">{aciertos} de {juego.preguntas.length} respuestas correctas</p>
        <button className="boton" onClick={onSalir}>Volver a los juegos</button>
      </section>
    );
  }

  return (
    <section className="partida">
      <button className="volver" onClick={onSalir}>← Salir</button>
      <small>{juego.titulo} · Pregunta {indice + 1} de {juego.preguntas.length}</small>
      <h1>{pregunta.enunciado}</h1>
      <div className="opciones">
        {pregunta.opciones.map((op, i) => {
          let clase = "opcion";
          if (elegida !== null && i === pregunta.correcta) clase += " bien";
          else if (elegida === i) clase += " mal";
          return (
            <button key={op} className={clase} onClick={() => responder(i)} disabled={elegida !== null}>
              {op}
            </button>
          );
        })}
      </div>
      {elegida !== null && (
        <>
          <p className="feedback">{elegida === pregunta.correcta ? "¡Correcto!" : "Casi. Mirá la respuesta marcada en verde."}</p>
          <button className="boton" onClick={siguiente}>Siguiente</button>
        </>
      )}
      {error && <p className="error">{error}</p>}
    </section>
  );
}
