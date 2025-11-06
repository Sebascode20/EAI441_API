#include <WiFiS3.h>
#include <ArduinoJson.h>

char ssid[] = "GalaxyA30";
char pass[] = "andre_2010";

// ⚠️ CAMBIA ESTA IP POR LA IP DE TU PC EN LA RED WiFi
// Ejecuta "ipconfig" en CMD/PowerShell y busca la IP en la red WiFi
const char SERVER_IP[] = "192.168.1.100"; // ← Cambia esto
const int SERVER_PORT = 3000;

const int trigPin = 10;
const int echoPin = 9;
const int motorIN3 = 3;
const int motorIN4 = 2;

int distance = 0;
unsigned long lastUpdate = 0;
const unsigned long UPDATE_INTERVAL = 500; // Enviar cada 500ms

void setup() {
  Serial.begin(9600);
  
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  pinMode(motorIN3, OUTPUT);
  pinMode(motorIN4, OUTPUT);
  stopMotor();
  
  Serial.print("Conectando a WiFi: ");
  Serial.println(ssid);
  
  WiFi.begin(ssid, pass);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  Serial.println();
  Serial.println("✅ WiFi conectado!");
  Serial.print("IP Arduino: ");
  Serial.println(WiFi.localIP());
  Serial.print("Conectando al servidor: ");
  Serial.print(SERVER_IP);
  Serial.print(":");
  Serial.println(SERVER_PORT);
}

void loop() {
  distance = readDistance();
  
  unsigned long now = millis();
  if (now - lastUpdate >= UPDATE_INTERVAL) {
    lastUpdate = now;
    
    // 1. Enviar distancia al servidor
    if (sendDistance(distance)) {
      Serial.print("📤 Distancia enviada: ");
      Serial.print(distance);
      Serial.println(" cm");
    }
    
    // 2. Obtener acción del motor desde el servidor
    String accion = getMotorAction();
    if (accion.length() > 0) {
      Serial.print("📥 Acción recibida: ");
      Serial.println(accion);
      executeMotorAction(accion);
    }
  }
  
  delay(50);
}

int readDistance() {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  
  long duration = pulseIn(echoPin, HIGH, 25000);
  int dist = duration * 0.034 / 2;
  return constrain(dist, 0, 400);
}

bool sendDistance(int dist) {
  WiFiClient client;
  
  if (!client.connect(SERVER_IP, SERVER_PORT)) {
    Serial.println("❌ Error: No se puede conectar al servidor");
    return false;
  }
  
  // Crear JSON con la distancia
  StaticJsonDocument<64> doc;
  doc["distancia"] = dist;
  String jsonBody;
  serializeJson(doc, jsonBody);
  
  // Enviar POST request
  client.print("POST /api/sensor HTTP/1.1\r\n");
  client.print("Host: ");
  client.print(SERVER_IP);
  client.print(":");
  client.print(SERVER_PORT);
  client.print("\r\n");
  client.print("Content-Type: application/json\r\n");
  client.print("Content-Length: ");
  client.print(jsonBody.length());
  client.print("\r\n");
  client.print("Connection: close\r\n");
  client.print("\r\n");
  client.print(jsonBody);
  
  // Esperar respuesta (leemos y descartamos)
  unsigned long timeout = millis();
  while (client.connected() && (millis() - timeout < 1000)) {
    if (client.available()) {
      client.read();
    }
  }
  
  client.stop();
  return true;
}

String getMotorAction() {
  WiFiClient client;
  
  if (!client.connect(SERVER_IP, SERVER_PORT)) {
    Serial.println("❌ Error: No se puede conectar al servidor");
    return "";
  }
  
  // Enviar GET request
  client.print("GET /api/motor HTTP/1.1\r\n");
  client.print("Host: ");
  client.print(SERVER_IP);
  client.print(":");
  client.print(SERVER_PORT);
  client.print("\r\n");
  client.print("Connection: close\r\n");
  client.print("\r\n");
  
  // Leer respuesta
  String response = "";
  unsigned long timeout = millis();
  bool headersPassed = false;
  
  while (client.connected() || client.available()) {
    if (millis() - timeout > 2000) break;
    
    if (client.available()) {
      String line = client.readStringUntil('\n');
      
      if (line == "\r") {
        headersPassed = true;
        continue;
      }
      
      if (headersPassed) {
        response += line;
      }
    }
  }
  
  client.stop();
  response.trim();
  response.toLowerCase();
  
  // Validar respuesta
  if (response == "izquierda" || response == "derecha" || response == "detener") {
    return response;
  }
  
  return "";
}

void executeMotorAction(String accion) {
  if (accion == "izquierda") {
    motorLeft();
  } else if (accion == "derecha") {
    motorRight();
  } else {
    stopMotor();
  }
}

void motorLeft() {
  digitalWrite(motorIN3, HIGH);
  digitalWrite(motorIN4, LOW);
}

void motorRight() {
  digitalWrite(motorIN3, LOW);
  digitalWrite(motorIN4, HIGH);
}

void stopMotor() {
  digitalWrite(motorIN3, LOW);
  digitalWrite(motorIN4, LOW);
}

