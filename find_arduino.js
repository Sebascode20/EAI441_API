// Script para encontrar la IP del Arduino en la red
import { networkInterfaces } from "os";

console.log("🔍 Buscando interfaces de red...\n");

const nets = networkInterfaces();
let found = false;

for (const name of Object.keys(nets)) {
  for (const net of nets[name]) {
    // Filtrar IPv4 y no loopback
    if (net.family === "IPv4" && !net.internal) {
      console.log(`📡 Interfaz: ${name}`);
      console.log(`   IP: ${net.address}`);
      console.log(`   Máscara: ${net.netmask}\n`);
      found = true;
    }
  }
}

if (!found) {
  console.log("❌ No se encontraron interfaces de red activas.");
}

console.log("\n💡 Sigue estos pasos:");
console.log("1. Abre el Monitor Serial del Arduino IDE");
console.log("2. Busca el mensaje 'IP del Arduino: XXX.XXX.XXX.XXX'");
console.log("3. O revisa el router/dispositivo móvil para ver qué IP tiene el Arduino");
console.log("\n📝 Una vez tengas la IP, ejecuta:");
console.log(`   $env:ARDUINO_HOST="http://IP_DEL_ARDUINO"; npm run start`);


