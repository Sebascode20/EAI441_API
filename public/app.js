// Usa la misma URL del servidor (funciona en desarrollo y producción)
const API = window.location.origin;
const $ = (id) => document.getElementById(id);

async function actualizar() {
  try {
    const res = await fetch(`${API}/api/state`);
    const data = await res.json();
    console.log("📥 Datos desde API:", data); // Debug opcional
    $("distancia").textContent = data.ultimaDistancia ?? "--";
    $("modo").textContent = data.modo ?? "--";
    $("accion").textContent = data.accionMotor ?? "--";
  } catch (err) {
    console.error("Error al actualizar:", err);
  }
}

async function setMode(mode) {
  await fetch(`${API}/api/mode`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mode }),
  });
  actualizar();
}

async function setMotor(accion) {
  await fetch(`${API}/api/motor`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ accion }),
  });
  actualizar();
}

$("auto").onclick = () => setMode("auto");
$("manual").onclick = () => setMode("manual");
$("izquierda").onclick = () => setMotor("izquierda");
$("derecha").onclick = () => setMotor("derecha");
$("detener").onclick = () => setMotor("detener");

setInterval(actualizar, 1000);
actualizar();
