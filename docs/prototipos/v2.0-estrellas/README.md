# Prototipo 2.0: focos, extras y estrellas

Board `Estrellas.dc.html` del canvas de diseño (artifact `771c2f43-f055-492b-ac71-9959186eb63c`, versión 1797478435-7a73).

- `plantilla.html`: fuente, con el marcador `__STARS__`.
- `estrellas.json`: estrellas de los últimos 30 días del historial de Loop con los focos y extras actuales. Se genera con `python3 herramientas/analisis/estrellas_json.py`.
- `anio.json`: días hechos en 2026 por hábito (`% del año - veces`), generado por el mismo script.
- `Estrellas.dc.html`: archivo generado y publicado en `project/`: `python3 -c "t=open('plantilla.html').read(); open('Estrellas.dc.html','w').write(t.replace('__STARS__', open('estrellas.json').read()).replace('__YEAR__', open('anio.json').read()))"`
- `canvas.json`: ubicación de los boards en el canvas.

Pantallas (pestañas): Hoy (estrellas a la derecha del título, focos y extras con `cantidad / % del año - veces`, últimos 7 días y un consejo con fuente), Mes (últimos 30 días con estrellas) y Hábitos (revisión de enero, "¿lo soltás?" con cuenta de respuestas, Incorporado o Abandonado, archivados). Tweak: escenario del día.

Reglas: `docs/estrategia/definicion-de-hecho.md`. Prueba de la lógica: `node pruebas/proto20_test.js`. Sin dato del día ni hitos (congelados). Es borrador; la pantalla Mes y Hábitos no se vieron en el emulador (solo la de Hoy).
