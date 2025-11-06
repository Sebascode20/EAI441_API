// =======================================================
//  Proyecto EAI441 - Servidor Node.js + API + Web
// =======================================================

import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import path from "path";
import { fileURLToPath } from "url";

// --- Configuración de rutas absolutas ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// --- Variables de estado ---
let ultimaDistancia = 0;
let modo = "auto";
let accionMotor = "detener";

// --- Middlewares ---
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public"))); // sirve la web

// =======================================================
//  Función automática de decisión
// =======================================================
function calcularAccion(distancia) {
  if (distancia >= 100 && distancia <= 200) return "derecha";
  if (distancia > 200 && distancia <= 300) return "izquierda";
  return "detener";
}

// =======================================================
//  ENDPOINTS
// =======================================================

// --- Recibir datos del Arduino (sensor) ---
app.post("/api/sensor", (req, res) => {
  const { distancia } = req.body;

  if (typeof distancia !== "number") {
    console.warn("❌ Petición inválida: distancia no numérica.");
    return res.status(400).json({ error: "Se requiere distancia numérica" });
  }

  ultimaDistancia = distancia;
  if (modo === "auto") accionMotor = calcularAccion(distancia);

  console.log(`📩 Recibido del Arduino → ${distancia} cm | Acción: ${accionMotor}`);

  res.json({ ok: true, modo, accionMotor });
});

// --- Devuelve acción actual (Arduino la consulta) ---
app.get("/api/motor", (req, res) => {
  res.send(accionMotor);
});

// --- Cambiar modo (auto/manual) desde la web ---
app.post("/api/mode", (req, res) => {
  const { mode } = req.body;

  if (["auto", "manual"].includes(mode)) {
    modo = mode;
    if (modo === "auto") accionMotor = calcularAccion(ultimaDistancia);
    console.log(`⚙️  Modo cambiado a: ${modo}`);
    return res.json({ ok: true, modo });
  }

  res.status(400).json({ error: "Modo inválido, usa 'auto' o 'manual'" });
});

// --- Cambiar acción del motor (solo manual) ---
app.post("/api/motor", (req, res) => {
  const { accion } = req.body;

  if (["izquierda", "derecha", "detener"].includes(accion)) {
    if (modo === "manual") {
      accionMotor = accion;
      console.log(`🕹️  Motor en modo manual → ${accionMotor}`);
    }
    return res.json({ ok: true, accionMotor });
  }

  res.status(400).json({ error: "Acción inválida" });
});

// --- Estado general (para mostrar en la web) ---
app.get("/api/state", (req, res) => {
  res.json({
    distancia: ultimaDistancia,
    modo,
    accionMotor,
  });
});

// --- Cualquier otra ruta carga la página principal ---
app.use((req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// =======================================================
//  Servidor en marcha
// =======================================================
app.listen(PORT, () => {
  console.log(`✅ Servidor IoT ejecutándose en: http://localhost:${PORT}`);
  console.log("📡 Endpoints disponibles:");
  console.log("   → POST /api/sensor   (Arduino envía distancia)");
  console.log("   → GET  /api/state    (Estado actual)");
  console.log("   → GET  /api/motor    (Arduino consulta acción)");
  console.log("   → POST /api/motor    (Web controla motor)");
  console.log("   → POST /api/mode     (Cambiar modo auto/manual)");
});
