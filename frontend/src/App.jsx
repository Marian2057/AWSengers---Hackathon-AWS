import { useEffect, useState } from "react";
import Jugar from "./pages/Jugar.jsx";
import Panel from "./pages/Panel.jsx";
import RequiereLogin from "./RequiereLogin.jsx";

const vistaDesdeHash = () => (window.location.hash === "#panel" ? "panel" : "jugar");

export default function App() {
  const [vista, setVista] = useState(vistaDesdeHash);

  useEffect(() => {
    const alCambiar = () => setVista(vistaDesdeHash());
    window.addEventListener("hashchange", alCambiar);
    return () => window.removeEventListener("hashchange", alCambiar);
  }, []);

  return (
    <>
      <nav className="nav">
        <span className="marca">AprendArg</span>
        <a href="#jugar" className={vista === "jugar" ? "activo" : ""}>Jugar</a>
        <a href="#panel" className={vista === "panel" ? "activo" : ""}>Panel para autoridades</a>
      </nav>
      <main className="contenedor">{vista === "panel" ? <RequiereLogin><Panel /></RequiereLogin> : <Jugar />}</main>
    </>
  );
}
