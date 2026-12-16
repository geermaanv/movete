# Verificación de lo marcado [verificar] en la estrategia

Fecha: 2026-12-16. Cada punto cita solo páginas leídas en esa sesión; lo que no se pudo leer está dicho. Las lecturas las hizo un agente de lectura web y se transcriben acá con sus límites. Nada de esto es asesoramiento legal ni médico.

## 1. Google Play: pruebas para cuentas personales nuevas

Fuente leída: https://support.google.com/googleplay/android-developer/answer/14151465?hl=en (sin fecha de actualización; pie "©2026 Google").

- Aplica a cuentas personales de desarrollador creadas después del 13 de noviembre de 2023.
- Hay que correr una prueba cerrada con al menos 12 testers inscriptos de forma continua durante 14 días antes de pedir acceso a producción. Los 14 días tienen que ser consecutivos; quien se va antes no cuenta.
- Después se pide "Apply for production" (tres secciones de preguntas). La revisión "usually takes seven days or less, but can occasionally take longer". Si hay menos de 12 testers o poca participación, puede pedir seguir con la prueba.
- La página no menciona las cuentas de organización: no dice que estén exentas ni que estén afectadas. Queda sin verificar.

Consecuencia: publicar en Play exige conseguir 12 personas reales durante 14 días. Eso es un obstáculo de distribución y a la vez una forma de tener los primeros usuarios.

## 2. FDA (Estados Unidos): política de bienestar general

Fuente leída: https://www.fda.gov/regulatory-information/search-fda-guidance-documents/general-wellness-policy-low-risk-devices

- Guía "General Wellness: Policy for Low Risk Devices", fecha "January 2026", estado "Final", contenido vigente al 06/01/2026.
- La página cita la ley (FD&C Act, sección 520(o)(1)(B)): el software "for maintaining or encouraging a healthy lifestyle and is unrelated to the diagnosis, cure, mitigation, prevention, or treatment of a disease or condition" no es un dispositivo.
- No se pudieron leer las dos condiciones de la política ni los ejemplos de afirmaciones fuera de la política (el PDF llegó ilegible). Queda sin verificar si "movimiento seguro para personas con una condición cardíaca" caería dentro o fuera.
- Es un documento de EE. UU.; no dice nada sobre Argentina.

## 3. ANMAT (Argentina): software como producto médico

Fuentes leídas: https://www.argentina.gob.ar/normativa/nacional/norma-332646/texto (Disposición 9688/2019) y https://www.argentina.gob.ar/normativa/nacional/norma-420715/texto (Disposición 8799/2025).

- El artículo 26 de la 9688/2019 dice que los programas informáticos que constituyen el software en sí mismo ("autónomos") se consideran productos médicos activos, excluyendo los programas "para usos generales administrativos que son utilizados en el marco de la asistencia sanitaria".
- El texto leído no menciona aplicaciones móviles ni excluye explícitamente bienestar, fitness o información general.
- No se pudieron leer los anexos. Además, el artículo 9 asigna el Anexo V a documentación de reválida, lo que contradice que ese anexo defina el software; hay que mirar el anexo real.
- La 8799/2025 trata de habilitación de fabricación e importación y no menciona software.
- Una búsqueda sugirió que la Disposición 64/2025 incorporó la definición del Mercosur de software médico; esa norma no se leyó y no se puede afirmar.

Conclusión honesta: con lo leído no se puede decir si movete caería bajo esta norma. Depende de la finalidad declarada de la app (afirmaciones sobre una enfermedad vs. bienestar general). Se necesita un profesional del derecho sanitario antes de ofrecerla a terceros con una condición cardíaca como público objetivo.

## 4. Rachas

Fuentes leídas: https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions y https://knowledge.insead.edu/marketing/consumer-streaks-are-motivating-key-keeping-them-alive (resumen de la universidad y blog de las autoras; no el artículo completo).

- Silverman y Barasch, Journal of Consumer Research 49(6), abril de 2023: siete estudios, más de 4.000 participantes (según el blog); uno con datos de un programa de gimnasio universitario y el resto simulaciones de uso de apps (ejercicio, idiomas, juegos).
- Mostrar una racha intacta aumenta el compromiso posterior respecto de mostrar una rota, independientemente de lo que se hizo en realidad. Ejemplo del blog: 66,23% contra 57,86% eligieron otro ejercicio de fuerza.
- En un estudio (aprender portugués o hawaiano en una app), quienes tenían una racha rota persistieron menos cuando se les destacó la ruptura que cuando no. El efecto es mayor si la persona se culpa y menor si puede reparar la racha.
- Sugerencias de las autoras: no destacar rachas rotas (por ejemplo, sin avisos cuando se rompe), definir la racha de forma más amplia (varias actividades, o por semana), permitir repararla; con cuidado de no definirla demasiado floja.
- Lo que no dicen las páginas: tamaños de muestra por estudio, duración de los efectos, si hay estudios de campo largos.

Lectura para movete: la evidencia no dice que las rachas sean malas; dice que mostrar una racha rota perjudica y que mostrar una intacta ayuda. "Sin rachas" renuncia a la parte que ayuda. Alternativa a evaluar: mostrar tramos en verde solo cuando están vivos, contar por semana, nunca mencionar lo roto. No se pudo verificar en campo ni a largo plazo.

## 5. Retención de apps de salud y fitness

Fuentes leídas: https://www.braze.com/resources/articles/mobile-app-retention (publicada el 24 de julio de 2026) y https://uxcam.com/blog/mobile-app-retention-benchmarks/ (título 2026; publicada en 2024 y modificada en octubre de 2026).

- Braze, día 30 en Health & Fitness: 3,9% en iOS y 3,4% en Android; fuente declarada: datos de AppsFlyer vía Business of Apps, 2026. No da día 1 ni día 7 por categoría y no aclara la definición de retención usada en esa tabla.
- UXCam, salud y fitness: día 1 con mediana de 25% (buenos: 35 a 45%), día 7 con mediana de 10% (15 a 22%), día 30 con mediana de 5% (8 a 12%). Los compila de AppsFlyer, Adjust, Sensor Tower y datos propios, sin separar qué viene de dónde. Define día N como la proporción de usuarios de una cohorte de instalación que vuelve a abrir la app exactamente el día N.
- Son medidas de instalaciones masivas, no de personas reclutadas una por una. No son comparables con mi apuesta de "4 de 10 marcando 3 días por semana en la semana 4".

Lectura para movete: lo normal en el mercado es perder casi todo en el primer mes. Un grupo chico de personas reclutadas debería retener bastante más; si no lo hace, es una señal fuerte. Usar los números de mercado como techo de realismo, no como meta.

## 6. Micro-ejercicio ("exercise snacks")

Fuentes leídas: https://blogs.bmj.com/bjsm/2025/10/24/exercise-snacks-small-bouts-big-benefits/ y https://pmc.ncbi.nlm.nih.gov/articles/PMC11562445/. El intento con la página de la Universidad de Birmingham falló (403).

- Blog del British Journal of Sports Medicine del 24 de octubre de 2025, escrito por los autores de una revisión sistemática con metaanálisis (la referencia del artículo no figura en la página): 11 ensayos aleatorizados, 414 participantes, intervenciones de 4 a 12 semanas, bloques de 5 minutos o menos al menos dos veces por día (subir escaleras, fuerza, tai chi).
- Mejoras en la capacidad cardiorrespiratoria de los adultos y en la resistencia muscular de los mayores. Sin mejora clara en fuerza, grasa, presión ni lípidos. Más de 90% completó las sesiones y cerca de 83% siguió las rutinas como estaban planeadas (sin definir los términos). La página no da la certeza de la evidencia ni datos de seguridad, y pide más investigación en poblaciones diversas. Los autores dicen que "pueden no reemplazar" al ejercicio tradicional.
- Revisión rápida de Brown y otros, American Journal of Lifestyle Medicine 2024 (registrada en PROSPERO): 12 estudios de bloques cortos de actividad aeróbica en adultos de 18 a 79 años, todos con resultados positivos; adherencia de 92% o más en cinco estudios. Se leyó completa solo la primera mitad de la página; los límites vienen de un resumen automático y no de texto literal.
- Ninguna de las dos habla de aneurisma de aorta ni de personas con enfermedad cardiovascular como grupo. Las intervenciones incluían subir escaleras, que no es apto para el usuario 0.

Lectura para movete: hay base para decir que los bloques cortos son factibles y se sostienen bien, pero la evidencia es de estudios chicos y no cubre el caso de una aorta dilatada. La app actual dejó de empujar varios bloques por día (el aviso por hora se reemplazó por un tablero diario y un aviso a la noche); la evidencia a favor es de bloques repetidos, no de un cierre diario.

## Qué quedó sin verificar

- Si una app como movete cae bajo la norma de software médico de Argentina o de otro país.
- Condiciones de la política de bienestar general de la FDA.
- Requisitos de Google Play para cuentas de organización.
- Efectos de las rachas en estudios de campo prolongados.
- Comparación de competidores del segmento B (queda lo de `docs/investigacion/`).
