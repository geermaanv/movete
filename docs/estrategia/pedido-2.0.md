# Pedido de la versión 2.0 de movete (borrador para aprobar)

Fecha: 2026-12-17. Es el paso 9 de `plan-articulo-aplicado.md`: el pedido que sale de repensar la app desde cero (`movete-desde-cero-osmani.md`) y de la definición de "hecho" (`definicion-de-hecho.md`, versión 2). La referencia visual es el prototipo del canvas: `docs/prototipos/v2.0-estrellas/` (artifact `771c2f43-f055-492b-ac71-9959186eb63c`, tablero "Estrellas.dc.html"). **No se construye ni se compila nada hasta que el dueño apruebe este pedido.** Lo marcado "propuesta" no está decidido.

## 1. Objetivo

Que el dueño tenga días buenos, día por día. Un día es bueno (verde o celeste) cuando hizo suficientes hábitos según los puntos de la definición. La app muestra eso con el color del día y una frase, sin obligación ni culpa.

## 2. Qué incluye

**Hoy (pantalla principal).** Frase del día ("Hoy", "Hoy vamos N hábitos", "Hoy es un buen día", "Hoy es un excelente día") y a la derecha el ícono de ajustes. Fondo del color del día con transición. Grilla de focos (2 columnas) y de extras (3 columnas, 16 px entre grupos, 8 px entre casillas). Cada casilla muestra el nombre y "cantidad / % del año - veces". Tocar = hecho, no, salteado, sin marcar (el "no" no suma; en un día pasado no hay salteado). Clic largo = detalle. Lugares libres como casilla "+". Confeti y respiro al marcar. Calendario del mes con flechas para ir a meses anteriores y volver. Dos tarjetas de estadísticas (mes que se mira y año). Tarjetas de preguntas (repaso mensual y "¿lo soltás?") arriba de los focos solo cuando corresponden.

**Detalle del hábito.** "‹ Volver"; nombre; selector de estado (Foco, Extra, Incorporado, Abandonado) con topes 4 y 6; estadísticas (veces y % del año); registro de los últimos 30 días; ajustes (se marca con Sí o No / Cantidad, cantidad, sube por semana, grupo).

**Hábitos (lista).** Focos "n de 4", extras "n de 6" con "% del año - veces", lugares libres, archivados con motivo. De un lugar libre se elige un archivado o se crea un hábito nuevo.

**Tipografía y espacio.** Tres tamaños de letra (12, 15 y 24 px), dos pesos (600 y 700) y un solo espaciado de 16 px, con 8 px entre casillas.

## 3. Reglas (con pruebas)

Están en `definicion-de-hecho.md` §2, §3 y §6. La lógica pura ya existe en `src/logic/dia.ts` y se prueba con `npx tsx pruebas/v20_dia.ts` (30 comprobaciones, incluida la repetición con el historial real de Loop). La lógica del prototipo se prueba con `node pruebas/proto20_test.js`.

## 4. Qué se retira o se congela de la 1.5.x

- **Se retira:** el contador "N de M" con color, la meta móvil (día típico + 1) y el desbloqueo en 8. El tablero 3 por 3 pasa a grilla de focos y extras. El editor de texto de hábitos (1.5) se reemplaza por la lista y el detalle.
- **Se congela todo lo que no se vio en el prototipo (no se muestra, no se borra):** dato del día, hitos, "Para sostenerlo", "Un día que no", "Comienzo", "Lo hago después de…", el mínimo, el interruptor "Costó", los avisos, Ajustes, Laboratorio y log de eventos, y las pantallas Progreso y Semana. Siguen como están en el código, sin pantalla nueva en la 2.0. Revisión 4 semanas después de instalar.

## 5. Decisiones (respondidas por el dueño el 2026-12-17)

1. **Marcar un hábito de cantidad:** el toque es "hecho" y muestra el número de la casilla. No se registra la cantidad hecha ni hay "Costó". La cantidad sube sola una vez por semana, por el incremento del detalle, si la semana anterior tuvo al menos 5 de 7 días hechos (confirmado por el dueño). También se puede ajustar a mano. Sin preguntas al marcar.
2. **Días anteriores:** sin deslizar. Se elige el día en el calendario del mes; abre ese día con las mismas casillas, editable (sin límite de días atrás; los futuros no se abren). Implementado en el prototipo y probado. En un día pasado no hay confeti, no hay salteado y las estadísticas no cambian en el prototipo (en la app deberán recalcularse).
3. **Salteado:** se sigue el criterio de Loop. Verificado en sesión (https://github.com/iSoron/uhabits/discussions/689, FAQ de Loop): un salto "deja el puntaje sin cambios y no rompe la racha". Entonces: no suma ni resta puntos, el día se pinta por los puntos que tenga y no cuenta para el % del año. No se verificó en esta sesión cómo lo manejan las otras apps.
4. **Todo lo que no se vio en el prototipo queda congelado** (ver §4). No hay fila de Ajustes ni Laboratorio nueva.
5. **Casos borde (resueltos):** meses de 6 filas funcionan (prueba: agosto 2026, 36 casillas); nombres largos se cortan a 2 líneas con puntos suspensivos; con menos de 4 focos o 6 extras, los lugares libres ocupan su sitio con "+".
6. **Valores:** Malasana en 60 s con +10 por semana (confirmado por el dueño; coincide con el catálogo en `src/data/exercises.ts`). Los grupos de cada hábito siguen de ejemplo: físico (Sentadillas, Malasana, Bici Fija, Daily Steps, Yoga Flow), mente (Daily Reading), alimentación (No Bread, Comer Despacio), descanso (White Noise). Pendiente: que el dueño los confirme.
7. **Historial antes de instalar:** los días previos se pintan con los roles actuales (aproximación); desde la instalación se guarda el rol de cada día.

### Abierto (2026-12-17, el dueño lo planteó después de probar la 2.0.0)

- **Los topes de 4 focos y 6 extras dejan cosas afuera.** Por ahora se dejan como están (decisión del dueño, 2026-12-17). Se retoma más adelante.
- **Datos numéricos propios (cintura, peso):** el dueño decidió que no van aparte: son hábitos donde se registra un valor. Propuesta del dueño (2026-12-17): un tercer tipo de tarjeta, **dato**, del ancho de un extra pero más baja, que no cuenta para los puntos ni las estadísticas y no tiene tope, y se elige en el detalle junto a Foco, Extra, Incorporado y Abandonado. Prototipo hecho en el canvas (ver README del prototipo). Confirmado por el dueño y construido en la 2.0.2 (`valores2.ts`, tarjeta de dato en Hoy, sección Datos en Hábitos, tipo Valor en el detalle).

## 6. Plan de construcción (cuando se apruebe)

1. **(Hecho 2026-12-17, `src/logic/estado2.ts`, `pruebas/v20_estado.ts`)** Conectar `src/logic/dia.ts` al estado: estado de cada hábito (foco, extra, incorporado, abandonado), foto de roles por día, respuestas a "¿lo soltás?". Migrar los hábitos actuales (focos: Sentadillas, Bici Fija, Daily Steps, Malasana; extras: Daily Reading, No Bread, Yoga Flow, White Noise, Comer Despacio). Pruebas con `npx tsx`.
2. **(Hecho 2026-12-17, `src/screens/Hoy2Screen.tsx`)** Pantalla Hoy nueva con los colores y la frase. Sin cambiar el almacenamiento de las marcas.
3. **(Hecho 2026-12-17, `Detalle2Screen.tsx`, `Habitos2Screen.tsx`, `ajustes2.ts`)** Detalle, lista de Hábitos y lugares libres.
4. **(Hecho 2026-12-17, dentro de Hoy, `estadisticas2.ts`)** Calendario y estadísticas por mes y por año.
5. **(Hecho 2026-12-17)** Retirar lo que corresponda (sección 4), con pruebas de que no se pierden datos.
6. Pasar `npx tsc --noEmit`, `npx expo lint` y todas las pruebas. Recién entonces proponer la compilación; el dueño la aprueba.

Cada paso se commitea en `main`. La 1.5.1 ya instalada no se toca. Hay un cambio de la rama `main` sin compilar: la progresión sin "pude hablar" (la 1.5.1 todavía lo tiene); la 2.0 lo incluiría.

## 7. Cómo se sabe que funcionó

- Antes: las pruebas de la definición pasan, el dueño recorrió el prototipo y aprobó el pedido.
- Después de instalar: 4 semanas de uso. Se mide fuera de la app el % de días verdes o celestes (referencia 55%, línea de base 57%). Se decide qué se retira y si se descongelan los datos.
- Si el dueño no la usa o la deja de abrir, eso es el dato: se vuelve a la 1.5.1 y se revisa el diseño.

## 8. Qué necesito del dueño

1. Recorrer el prototipo y decir qué cambiaría.
2. Confirmar los grupos (§5.6).
3. Aprobar el pedido (o decir qué falta).
4. Aprobar la compilación cuando las pruebas pasen. Antes no compilo nada.
