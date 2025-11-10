import { useState, useEffect } from "react";
import fondoFarmacity from "./fondo-farmacity.png";
import iconoImpresora from "./impresora.png";
import flechaAbajo from "./flecha.png";
import "./index.css";
import "./App.css";

const { ipcRenderer } = window.require("electron");
document.body.style.backgroundImage = `url(${fondoFarmacity})`;

function App() {
  const [pantalla, setPantalla] = useState("inicio");
  const [turno, setTurno] = useState(null);

  // Enviar mensaje a main.js para imprimir toda la ventana
useEffect(() => {
  if (pantalla === "resultado" && turno !== null) {
    ipcRenderer.send("imprimir-turno", turno); // <-- PASAMOS EL TURNO
  }
}, [pantalla, turno]);


  // Volver a inicio después de 5 segundos
  useEffect(() => {
    if (pantalla !== "resultado") return;
    const timer = setTimeout(() => setPantalla("inicio"), 5000);
    return () => clearTimeout(timer);
  }, [pantalla]);

  // Pedir turno
  const pedirTurno = async (tipo) => {
    try {
      const res = await fetch(`http://SERVIDOR-PC:3001/turnos/${tipo.toLowerCase()}`, {
        method: "POST",
      });
      const data = await res.json();
      setTurno(data.numero);
      setPantalla("resultado");
    } catch (error) {
      console.error(error);
      alert("No se pudo generar el turno. Verifique que el backend esté corriendo.");
    }
  };

  // Pantallas
  if (pantalla === "inicio") {
    return (
      <div onClick={() => setPantalla("opciones")} className="inicio-texto">
        Toque la pantalla para comenzar
      </div>
    );
  }

  if (pantalla === "opciones") {
    return (
      <div className="contenedor-opciones">
        <button className="menu-opciones" onClick={() => pedirTurno("os")}>
          Obra Social
        </button>
        <button className="menu-opciones" onClick={() => pedirTurno("cp")}>
          Particular
        </button>
        <button className="menu-opciones" onClick={() => setPantalla("inicio")}>
          Salir
        </button>
      </div>
    );
  }

  if (pantalla === "resultado") {
    return (
      <div className="resultado">
        <h2>Su número es:</h2>
        <h3>{turno}</h3>
        <img src={iconoImpresora} alt="Impresora" className="icono-impresora" />
        <h4>Imprimiendo su ticket</h4>
        <div className="puntos-cargando">
          <span></span>
          <span></span>
          <span></span>
        </div>
        <img src={flechaAbajo} alt="Flecha" className="flecha-abajo" />
      </div>
    );
  }
}

export default App;
