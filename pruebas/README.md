# Pruebas de lógica

Scripts sueltos que se usaron para verificar cada versión. Corren con `npx tsx pruebas/<archivo>.ts` desde la raíz del repo.

- `check4.ts`: tablero, marcas, aviso de la noche, experimento `noche`, estadísticas, progresión (v1.3.0).
- `check5.ts`: activar a mano un ejercicio bloqueado (v1.3.1).
- `check.ts`–`check3.ts`, `dump*.ts`: versiones anteriores (v1.1–v1.2).
- `proto14_test.js`: prototipo v1.4 (detalle, ancla, cómo sostener, dato del día, hitos). `node pruebas/proto14_test.js`.
- `js_test*.js`, `tb.js`, `days.json`: pruebas de la lógica de los prototipos del canvas.
- `proto20_test.js`: prototipo 2.0 del canvas (colores, frase, lugares libres, detalle, lista, estadísticas por mes). `node pruebas/proto20_test.js`.
- `v20_dia.ts`: lógica pura del día de la 2.0 (`src/logic/dia.ts`). `npx tsx pruebas/v20_dia.ts`.
- `v21_corazon.ts`: corazón verde del día (criterio, determinista, no se mueve al marcar) y aviso de las 9:00 (se apaga tras 7 días ignorados, toque o marca reinician). `npx tsx pruebas/v21_corazon.ts`.
- `v21_festejos.ts`: festejos (determinista, no repite el del día anterior, el raro sale cerca de 1 de cada 10, todas las piezas con tiempos válidos). `npx tsx pruebas/v21_festejos.ts`.
- `gen_plan.ts`: genera `plan.json` con el historial de Loop (reemplazado por `gen_prototipo.ts`).
- `gen_prototipo.ts`: genera los JSON del prototipo (estrellas, año, meses, registro, plan) desde el export de la app en `datos/`.
- `fixtures/loop-2026-12-15/`: datos del historial de Loop usados por `v20_dia` y `v20_estadisticas`.
- `v20_estadisticas.ts`: calendario y estadísticas del mes y del año contra los números del prototipo. `npx tsx pruebas/v20_estadisticas.ts`.
- `v20_estado.ts`: estado 2.0 (`src/logic/estado2.ts`): migración sin tocar datos, fotos de roles por día, topes, "¿lo soltás?" y repetición con el historial real (distribución [2,0,11,13,4]). `npx tsx pruebas/v20_estado.ts`.
