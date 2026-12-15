# Prototipo v1.4: dato del día e hitos

Pantalla del canvas de diseño (artifact `771c2f43-f055-492b-ac71-9959186eb63c`).

- `plantilla.html`: fuente. Tiene el marcador `__DAYS__`.
- `days.txt`: días reales importados de Loop. Día 0 = 2025-01-01; el prototipo toma como hoy el día 713 (2026-12-15).
- `Mosaico.dc.html`: archivo generado, el que se publica en `project/` del canvas:
  `python3 -c "t=open('plantilla.html').read(); open('Mosaico.dc.html','w').write(t.replace('__DAYS__', open('days.txt').read()))"`
- `canvas.json`: ubicación de la pantalla en el canvas.

Estado: `plantilla.html` ya tiene "Lo hago después de…" en la pantalla de detalle (se abre manteniendo apretada la casilla), pero esta versión no está probada ni publicada. En el canvas sigue publicada la variante anterior, con el texto en la casilla.
