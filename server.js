import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

let ultimaDistancia = 0;
let modo = "manual";
let accionMotor = "detener";

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

function calcularAccion(distancia) {
  if (distancia >= 0 && distancia <= 40) return "detener";     
  if (distancia >= 50 && distancia <= 70) return "derecha";    
  if (distancia >= 80 && distancia <= 100) return "izquierda";  
  return "detener"; 
}

app.post("/api/sensor", (req, res) => {
  const { distancia } = req.body;
  ultimaDistancia = distancia;
  if (modo === "auto") accionMotor = calcularAccion(distancia);
  console.log(`[Sensor] → ${distancia} cm | Acción: ${accionMotor}`);
  res.json({ ok: true, modo, accionMotor });
});

app.get("/api/motor", (req, res) => res.send(accionMotor));

app.post("/api/motor", (req, res) => {
  const { accion } = req.body;
  if (modo === "manual" && ["izquierda", "derecha", "detener"].includes(accion)) {
    accionMotor = accion;
    console.log(`🕹️ Modo manual → ${accionMotor}`);
  }
  res.json({ ok: true, accionMotor });
});

app.post("/api/mode", (req, res) => {
  const { mode } = req.body;
  if (["manual", "auto"].includes(mode)) {
    modo = mode;
    if (modo === "auto") accionMotor = calcularAccion(ultimaDistancia);
    console.log(`⚙️ Modo cambiado a: ${modo}`);
    return res.json({ ok: true, modo });
  }
  res.status(400).json({ error: "Modo inválido" });
});

app.get("/api/state", (req, res) => res.json({ ultimaDistancia, modo, accionMotor }));

app.listen(PORT, () => {
  console.log(`✅ Servidor en http://localhost:${PORT}`);
});
