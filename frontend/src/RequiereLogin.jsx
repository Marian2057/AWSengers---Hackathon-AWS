// Envuelve el panel: si no hay sesion muestra el formulario de ingreso.
// Uso: <RequiereLogin><Panel /></RequiereLogin>
import { useState } from "react";
import { iniciarSesion, cerrarSesion, haySesion, loginActivo } from "./auth.js";

export default function RequiereLogin({ children }) {
  const [logueado, setLogueado] = useState(haySesion());
  const [email, setEmail] = useState("");
  const [clave, setClave] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  if (logueado) {
    return (
      <>
        {loginActivo && (
          <div style={{ textAlign: "right", maxWidth: 912, margin: "12px auto 0" }}>
            <button onClick={() => { cerrarSesion(); setLogueado(false); }}>Cerrar sesión</button>
          </div>
        )}
        {children}
      </>
    );
  }

  async function enviar(e) {
    e.preventDefault();
    setError(""); setCargando(true);
    try {
      await iniciarSesion(email, clave);
      setLogueado(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <form onSubmit={enviar} style={{ maxWidth: 360, margin: "48px auto", display: "grid", gap: 12 }}>
      <h2>Panel para autoridades</h2>
      <p>Ingresá con el usuario que te dio el equipo.</p>
      <label>Email
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
               autoComplete="username" style={{ width: "100%" }} />
      </label>
      <label>Clave
        <input type="password" required value={clave} onChange={(e) => setClave(e.target.value)}
               autoComplete="current-password" style={{ width: "100%" }} />
      </label>
      {error && <p role="alert" style={{ color: "#c0392b" }}>{error}</p>}
      <button type="submit" disabled={cargando}>{cargando ? "Ingresando..." : "Ingresar"}</button>
    </form>
  );
}
