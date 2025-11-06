# Cómo obtener la IP del Arduino

Después de subir el sketch, abre el Monitor Serial (115200 o 9600 baudios).

El Arduino debería mostrar su IP cuando se conecta. Si no la ves, agrega esta línea en el setup() después de `server.begin()`:

```cpp
Serial.print("IP del Arduino: ");
Serial.println(WiFi.localIP());
```

La IP será algo como: `192.168.43.XXX` o `172.16.XX.XX` (en la red GalaxyA30).


