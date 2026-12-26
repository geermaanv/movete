# Prototipo 2.0: focos, extras y estrellas

Board `Estrellas.dc.html` del canvas de diseño (artifact `771c2f43-f055-492b-ac71-9959186eb63c`, versión 1797478435-7a73).

- `plantilla.html`: fuente, con el marcador `__STARS__`.
- `estrellas.json`: estrellas de los últimos 30 días del historial de Loop con los focos y extras actuales. Se genera con `python3 herramientas/analisis/estrellas_json.py`.
- `anio.json`: días hechos en 2026 por hábito (`% del año - veces`), generado por el mismo script.
- `Estrellas.dc.html`: archivo generado y publicado en `project/`: `python3 -c "t=open('plantilla.html').read(); open('Estrellas.dc.html','w').write(t.replace('__STARS__', open('estrellas.json').read()).replace('__YEAR__', open('anio.json').read()))"`
- `canvas.json`: ubicación de los boards en el canvas.

Pantallas (pestañas): Hoy (estrellas a la derecha del título, focos y extras con `cantidad / % del año - veces`, últimos 7 días y un consejo con fuente), Mes (últimos 30 días con estrellas) y Hábitos (revisión de enero, "¿lo soltás?" con cuenta de respuestas, Incorporado o Abandonado, archivados). Tweak: escenario del día.

Reglas: `docs/estrategia/definicion-de-hecho.md`. Prueba de la lógica: `node pruebas/proto20_test.js`. Sin dato del día ni hitos (congelados). Es borrador; la pantalla Mes y Hábitos no se vieron en el emulador (solo la de Hoy).

## Cambios 2026-12-17
- El estado del día vuelve a colores (gris, naranja, amarillo, verde, celeste) en lugar de estrellas. Opción `color`: fila de Hoy, menú inferior o ambos.
- Más aire entre focos y extras.
- Se reemplaza el consejo por el bloque "Tu 2026": veces en el año, valor general (promedio de los 9 hábitos), días con 3 estrellas o más en 30 días y hábito más constante.
- Semana y Mes se muestran en color.

## Paleta (2026-12-17)
El color del día va solo en el menú inferior. Opción `paleta`: azules (por defecto), cálida, o verde del día con casillas hechas en negro. Así el color del día no coincide con el verde de las casillas.

## Semáforo + celeste (2026-12-17)
- Día: gris, rojo, amarillo, verde, celeste (solo en el menú inferior y en la carita).
- Carita a la derecha de "Hoy": cambia de boca con los puntos.
- Casillas: hecho en tinta, violeta o ciruela (opción `casillas`); salteado = gris con borde punteado y raya. Toque: hecho, salteado, sin marcar.
- Mes de diciembre en Hoy (hoy con borde).

## Sin menú (2026-12-17)
- Casillas hechas en verde pálido; el verde fuerte queda para el día.
- Mes en Hoy con navegación a meses anteriores (hasta enero 2026) y vuelta; datos de todo 2026 desde loop.db.
- Sin menú inferior: franja de color del día abajo. Se llega a Hábitos con el ícono de ajustes (punto cuando hay algo para responder) y al detalle de un hábito con clic largo.
- Detalle: rol, veces y % del año, archivar como incorporado o abandonado.

## Fondo y alegría (2026-12-17)
- Sin franja ni carita. El fondo de Hoy toma el color del día (opción `fondo`: suave o pleno), con transición.
- Alegría (opción `alegría`): el tilde de cada hábito "salta" al marcarse; desde buen día aparece una palabra a la derecha de Hoy y cae confeti una vez.
- Las estadísticas siguen al mes que se mira (`meses.json`, generado por `herramientas/analisis/estrellas_json.py`).
- Generar el tablero: reemplazar `__STARS__`, `__YEAR__` y `__MONTHS__` de `plantilla.html` por `estrellas.json`, `anio.json` y `meses.json`.

## Frase y fondo pleno (2026-12-17)
- Solo fondo pleno. El título de Hoy es una frase: "Hoy", "Hoy vamos por N" (N = hábitos hechos; desde el 2026-12-17: "Hoy vamos N hábitos", sin "por"), "Hoy es un buen día", "Hoy es un excelente día". El ícono de ajustes tiene círculo propio para no perderse.
- Opción `alegría`: frase / frase y respiro (la casilla marcada "respira" una vez) / frase, respiro y confeti (más confeti y dos pasadas en excelente).

## Estadísticas y edición (2026-12-17)
- Arreglo: con verde o celeste el texto heredaba color blanco y las estadísticas (tarjeta blanca) desaparecían. Ahora las tarjetas fijan texto oscuro.
- Estadísticas del mes y, debajo, las del año (no dependen del mes que se mira).
- Sin ícono de ajustes. Clic largo en un hábito abre el detalle, que tiene "Editar todos los hábitos"; además hay un botón discreto "Editar hábitos" al final de Hoy (con punto si hay algo para responder).

## Espaciado (2026-12-17)
Todo en 16 px (márgenes de pantalla, entre bloques, padding de tarjetas y separación interna), salvo 8 px entre casillas.

## Tipografía (2026-12-17)
Tres tamaños: 12 (etiquetas, subtítulos, extras, días), 15 (texto, nombres de focos, botones), 24 (frase, títulos de pantalla, números de estadísticas, flechas del mes). Dos pesos: 600 y 700.

## Acceso a edición (2026-12-17)
Se quitó el botón "Editar hábitos" del final. Entradas: casilla punteada "+" en el lugar libre de extras (con punto si hay algo para responder; desaparece con 6 extras) y clic largo en un hábito, que abre el detalle con "Editar todos los hábitos".

## Detalle del hábito (2026-12-17)
- "‹ Volver" como botón; "Editar todos" a la derecha del nombre.
- Foco / Extra es un selector de dos opciones; respeta los topes (4 focos, 6 extras) y avisa cuando no hay lugar.
- Registro de los últimos 30 días (`registro.json`, de `loop.db`).
- En Hábitos, los archivados desde la app tienen "Reactivar".
- Generar el tablero: además reemplazar `__REG__` por `registro.json` y `__PLAN__` por `plan.json` (se genera con `npx tsx pruebas/gen_plan.ts`).

## Estado y ajustes del hábito (2026-12-17)
- Un solo selector de estado en el detalle: Foco, Extra, Incorporado, Abandonado. Foco y Extra respetan los topes (4 y 6); Incorporado y Abandonado archivan, y desde Hábitos se abre un archivado para volver a Foco o Extra.
- Tarjeta "Ajustes", más corta: Se marca con (Sí o No / Cantidad), cantidad y sube por semana (solo con cantidad) y grupo. En el catálogo la cantidad solo baja a mano y el incremento llega a 2 veces el del catálogo.
- Congelado: "Lo hago después de" y "Mínimo" (no se muestran). Malasana: 60 s, +10 por semana (confirmado).

## Lugares libres (2026-12-17)
- Topes fijos: 4 focos y 6 extras. Para sumar uno hay que archivar o abandonar otro; el lugar que queda libre aparece como casilla "+" (en focos o en extras, según el lugar).
- La casilla "+" abre la lista de archivados; elegir uno lo pone en ese lugar. Sin pantalla "Editar todos" ni punto de aviso.
- Los archivados históricos de Loop (No Azúcar++, Ayuno, Kettlebell) son hábitos reales del prototipo: se pueden abrir y reactivar.
- El repaso del mes y los "¿lo soltás?" se muestran como tarjetas arriba de Hoy cuando corresponden.
- Hábito nuevo: en la lista del lugar libre, un nombre y "Crear en este lugar". Solo se crea si hay lugar libre; para sumar uno hay que archivar otro antes (el nuevo "pisa" al viejo). El campo de nombre no se probó en el canvas.

## Pantalla Hábitos (2026-12-17)
Se llega con el ícono de ajustes, a la derecha de la frase de Hoy. Lista los focos (n de 4) y extras (n de 6) con " 0el año - veces", los lugares libres ("+ Lugar libre", que abren la lista de archivados y el alta de un hábito nuevo) y los archivados con su motivo. Tocar un hábito abre su detalle y "Volver" regresa a la lista.

## Elegir un día anterior (2026-12-17)
- Se toca un día del calendario del mes y Hoy muestra ese día: la frase pasa a ser la fecha (p. ej. "Martes 8 de diciembre"), el fondo sigue los puntos de ese día y las casillas se pueden marcar. Tocar el día de hoy vuelve a hoy. Los días futuros no se abren. Sin deslizar.
- En un día pasado: sin salteado, sin confeti, el % del año no suma. Las marcas de los días 16-nov a 15-dic salen del historial de Loop (`registro.json`). Limitación del prototipo: las estadísticas no se recalculan al editar un día pasado.
- Nombres largos: tope de 2 líneas con puntos suspensivos. Meses de 6 filas probados (agosto 2026).

## Datos: tercer tipo de tarjeta (2026-12-17)
- Los hábitos tienen tres lugares en Hoy: foco (grande, 2 por fila), extra (3 por fila) y **dato** (3 por fila pero 48 px de alto, con el nombre arriba y el valor abajo). El dato **no suma puntos, no cambia el color ni la frase del día y no tiene tope**. Pensado para lo que se registra como un valor (peso, cintura), sin tocar los topes de 4 y 6.
- En el detalle, el selector de estado es: Foco, Extra, Dato, Incorporado, Abandonado. Pasar un hábito a Dato libera su lugar de foco o extra. Se puede volver a foco o extra si hay lugar.
- Un dato se marca con Valor (o con Sí o No, si se prefiere): la casilla muestra el último valor con su unidad ("82,7 kg"). Al tocarla se abre un panel con − y + (paso 0,1 o 0,5) que arranca del último valor, con Guardar, Cancelar y "Quitar el valor de este día". Funciona también en días pasados. Cargado, queda en verde claro como hecho, pero no suma.
- Detalle de un dato: gráfico de los últimos 26 registros, último valor y cambio en 30 días. Ajustes: Se marca con Sí o No, Cantidad o Valor, con unidad (kg, cm, %) y paso al cargar.
- La lista de Hábitos tiene la sección "Datos, no suman al color del día" con "+ Dato nuevo" (un dato nuevo arranca como Valor en kg).
- La propiedad `valores` (peso y cintura / sin) del canvas activa el ejemplo: Peso y Cintura como datos. Los valores son de ejemplo, no datos reales. Las pruebas corren con `valores: sin` salvo los grupos 20 y 21.
- Este prototipo todavía no tiene lo que se hizo directo en la app: el menú en lugar del ícono de ajustes, el calendario unido a las estadísticas del mes, el gráfico de 12 meses y el estado "no" del toque.

- Frase de avance (2026-12-17): "Hoy vamos 3 hábitos" (sin "por"; "1 hábito" en singular). N es la cantidad de focos y extras hechos; los datos no cuentan.
- Tarjeta de dato: 48 px de alto, nombre entero arriba y valor abajo (la versión de 36 px en una fila se descartó).
- Toque con "no" (2026-12-17): hoy recorre sin marcar, hecho, no (gris, con una cruz roja arriba a la derecha, en el mismo lugar que el check; no suma), salteado y sin marcar; en un día pasado no hay salteado. Igual que la app en `main`.

## Números de las estadísticas
Los números de las tarjetas de estadísticas pasan de 24 a 15 px (igual que el título del mes). En la app, la primera estadística ahora es "días con todos los focos hechos" (antes "veces, sumando todos los hábitos", que no decía nada). El prototipo conserva el texto anterior porque no tiene el historial diario de focos.

## Últimos 12 meses y estadísticas del mes (2.0.5)
La tarjeta "Últimos 12 meses" muestra una columna por mes (meses en el eje horizontal) con su valor general (%) escrito arriba. Las 4 estadísticas del mes son: valor general, contra el mes anterior, el más constante y el que más creció.

## Plan del día, avisos y sorpresa (REEMPLAZADO por el corazón verde, 2026-12-19)
- **Plan:** tarjeta "Propuesta para llegar a verde hoy" arriba de los focos; no aparece si el día ya está en verde. Propone 2 focos y 3 extras, los de mayor tasa ese día de la semana según el historial de Loop (21-sep a 14-dic, `plan.json`). Los domingos (días buenos por debajo de 40%) propone algo suave que apunta a amarillo. Los hábitos hechos se tiñen de verde y el check va a la derecha del nombre. No es una lista de tareas: dice "cualquier combinación de 5 puntos sirve".
- **Avisarme:** interruptor apagado por defecto, con su explicación siempre visible. Texto: "Hasta 2 avisos por día, a las 9:00 y a las 18:00." (la regla de apagarse solos tras 3 ignorados queda en la lógica, sin texto).
- **Sorpresa:** se sacó por ahora (decisión del dueño, 2026-12-17).
- **Tweaks:** plan (con/sin) y día del plan (para ver jueves o domingo).
- **Límite:** el día de la semana describe pero no predice mejor que el promedio (acierta 40 de 85 contra 44 de "siempre lo mismo"). Por eso el plan se presenta como camino probable, no como pronóstico. Se medirá con semanas alternadas (con plan, sin plan).

## Plan compacto (REEMPLAZADO por el corazón verde, 2026-12-19)
Desde la primera marca del día, la tarjeta del plan se compacta sola: título, "n de 5" con una flecha y 5 segmentos que se pintan de verde con los puntos reales del día (cualquier combinación cuenta, no solo lo propuesto). Tocar el encabezado la abre o la cierra; esa elección se respeta mientras dure la sesión. Abierta muestra pastillas, explicación y "Avisarme".

## Corazón verde (propuesta, 2026-12-19)
Reemplaza la tarjeta del plan, que el dueño dejó de usar a los 3 días por obvia. Un corazón verde (♥) aparece antes del nombre en UNA tarjeta de hábito por día (el check queda a la derecha). Criterio: el hábito se hace bien ese día de la semana (tasa >= 40% en el historial de Loop, `plan.json`) y hace 3 días o más que no se hace; el elegido cambia según el día. El orden de las tarjetas no cambia. Al hacer el hábito, el corazón salta y pasa a verde más oscuro; no se reasigna a otro hábito ese día. Idea para la app: se apaga solo si se ignora 7 días seguidos. Pendiente de decisión del dueño: mantener o quitar los avisos de las 9:00 y 18:00.
- **Tweaks:** corazón (con/sin) y día (para ver cómo cambia).

## Realce del corazón (6 variantes, 2026-12-19)
El corazón inicial no sobresalía. Tweak `realce` para comparar: 1 halo verde que respira y borde grueso; 2 corazón grande blanco en círculo verde, con latido; 3 la tarjeta sube al primer lugar de su grupo; 4 tarjeta distinta (fondo verde claro, sombra, un poco más grande); 5 línea de dato ("hace 5 días", en focos también "67% los jueves"); 6 el corazón es una insignia en una esquina que cambia según el día. También `combo 1+2+3+5` (por defecto) y `las seis juntas`.

## Festejos variables (propuesta, 2026-12-19)
Al llegar a verde sale un festejo distinto cada día. Catálogo de 8: confeti, globos, estrellas, fuegos artificiales, ola de color, lluvia de meteoritos, luciérnagas, burbujas. El del día se elige por la fecha (los 7 días de la semana dan 7 distintos). En un día celeste (7 puntos) el mismo festejo es más grande. Raro: lluvia de monedas (monedas doradas que giran, frase "Hoy llueven monedas"), pensado para 1 de cada 10 verdes. Con cada hábito marcado hay un destello corto en la tarjeta. Tweaks: `festejo` (automático o cada uno), `día`, `escenario` (verde, celeste). El botón "repetir festejo" es solo del prototipo.
Nota: la app ya tiene confeti (`Confeti` en `Hoy2Screen.tsx`: 18 piezas al llegar a verde, 44 en dos pasadas al llegar a celeste). Este prototipo no lo dibujaba; ahora el confeti es uno de los 8 festejos y el resto son nuevos. Una nota anterior de este README decía lo contrario por error.

Ajuste tras la primera prueba (2026-12-19): más piezas en todos (confeti 80/140, globos 24/40, estrellas 48/80, fuegos 5/8 explosiones de 26 chispas, luciérnagas 36/60, burbujas 30/50), y contraste: cada pieza lleva sombra oscura y borde, y las luciérnagas y burbujas son más grandes y con borde propio, porque el fondo del día es verde o celeste claro. El cometa solitario pasó a lluvia de meteoritos (20/34 estelas en diagonal). El día dorado pasó a lluvia de monedas.

## Festejos con piezas variables (2026-12-19)
Además del tipo de movimiento hay lluvias con distintas piezas: ositos, donas, pizzas, gatitos, ranitas, flores y monedas (emojis del sistema; sin imágenes ni personajes con derechos). El automático elige entre 14 festejos según el día. El cometa solitario no se veía: un valor viejo del tweak dejaba el festejo vacío, ahora cae en el automático, y los meteoritos subieron a 40 estelas (64 en celeste), de 170 px. Verificado renderizando los festejos en un navegador (Playwright) sobre el fondo verde y el celeste.

## Dos estados: hecho o no hecho (propuesta, 2026-12-22)
Pedido del dueño: sacar "salteado" y simplificar. Cada casilla de hábito está en no hecho (tarjeta blanca, sin cruz ni nada) o en hecho (verde, con check). Tocar alterna entre los dos, hoy y en días pasados. Desaparecen el estado gris, la cruz roja y el salteado. Los datos (peso, cintura) no cambian. Una primera versión mostraba una cruz roja en el no hecho; el dueño prefirió el blanco liso.

## Datos reales hasta el 25/12/2026

- Los JSON (`estrellas`, `anio`, `meses`, `registro`, `plan`) ahora salen del export de la app (`datos/estado-2026-12-26.json`) con `npx tsx pruebas/gen_prototipo.ts`. Ese script reemplaza a `herramientas/analisis/estrellas_json.py` y `pruebas/gen_plan.ts`, y usa la misma lógica de la app (`markOf`).
- Hoy del prototipo: sábado 26/12. El registro cubre del 26/11 al 25/12; el año cuenta 359 días.
- Los datos de Loop hasta el 15/12 quedan en `pruebas/fixtures/loop-2026-12-15/` para las pruebas `v20_dia` y `v20_estadisticas`, que dependen de esos valores.
- Cambio respecto de Loop: el export de la app trae algunos días hechos más hasta el 15/12 (sentadillas, pasos, lectura, sin pan: 1 más cada uno) y el 15/12 con 6 puntos en vez de 0.
