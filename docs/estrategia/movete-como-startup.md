# movete como startup: borrador de estrategia

Estado: borrador del 2026-12-16, para revisar y desafiar (ver `desafios.md`). Lo de mercado, regulación y tiendas son suposiciones sin verificar, marcadas con [verificar]. Lo que sí está probado es lo aprendido construyendo la app para un usuario (Germán).

Ambición declarada por el dueño: "la mejor app de hábitos". Este documento la traduce a algo medible; la tensión entre esa ambición y un nicho está discutida en `desafios.md`.

## 1. Qué se aprendió con el usuario 0

- El diferencial no es "otro registro de hábitos" (Loop ya existe y es gratis).
- Lo que diferencia a movete:
  1. Movimiento seguro con límites médicos incorporados: sin carga, sin aguantar el aire, "tenés que poder hablar".
  2. Sin culpa: sin rachas, sin "pendiente", sin mensajes de reentrada. Ver todo verde es el incentivo.
  3. Recompensa por curiosidad con datos verificados y con fuente (dato del día, hitos) y datos propios.
  4. Medición honesta: el Lab prueba si lo que hacés (avisos, intervalos) sirve de verdad.
- Lo que sirve solo para el usuario 0: el editor de texto (usuario avanzado), la importación de Loop, el catálogo cargado a mano.

## 2. Usuario y problema (hipótesis a validar)

| Segmento | Dolor | Por qué podría recomendarla | Riesgo |
|---|---|---|---|
| A. Adultos 50+ con una condición cardiovascular a los que el médico les dijo "movete, pero con cuidado" | No saben qué es seguro; las apps de fitness empujan a más carga | Confianza y seguridad | Alto: responsabilidad médica, regulación [verificar] |
| B. Adultos 45+ de oficina con dolor de espalda, cuello y postura | Horas sentados; los ejercicios de las apps de fitness son largos | Micro-pausas sin ropa de gimnasio | Medio: hay muchas apps de pausas [verificar] |
| C. Usuarios de Loop que quieren motivación sin gamificación infantil | Aburrimiento de la planilla | Dato del día, hitos | Bajo, pero son pocos y no pagan |

Recomendación inicial: empezar por B con el cuidado de A incorporado (sin carga, hablar siempre). B no obliga a prometer nada médico. A se suma cuando haya un catálogo revisado por un profesional.

## 3. Propuesta de valor en una frase

"Moverte un poco todos los días, de forma segura, y cerrar el día en verde sin culpa."

## 4. Apuestas a probar (en orden de riesgo)

1. **Retención a 4 semanas:** ¿al menos 4 de cada 10 personas siguen marcando 3 días por semana o más en la semana 4? Si falla, nada de lo demás importa.
2. **Activación:** ¿alguien nuevo marca su primer verde en menos de 5 minutos desde que abre la app?
3. **El incentivo funciona:** ¿con dato del día y hitos se marcan más días que sin ellos? (A/B entre usuarios; el Lab ya lo hace dentro de una persona). Si falla, se simplifica y se saca la motivación.
4. **Resultado percibido:** ¿terminan el día más contentos? (un toque opcional a la noche).

Criterio de abandono de una apuesta: se escribe antes de empezar (ver `desafios.md`, sección "qué la falsificaría").

## 5. Qué construir en dos semanas (y qué no)

Semana 1: que otra persona la use sin ayuda.
- Onboarding de 3 pantallas con planes iniciales de 3 a 5 casillas ("postura de escritorio", "piernas y glúteos", "tobillo y cadera").
- Texto de seguridad claro desde el primer uso: "si no podés hablar mientras lo hacés, pará" y aviso de que no reemplaza al médico.
- Medición opt-in sin datos personales: días activos por semana, casillas marcadas, versión. Requiere un destino para recibirla y una política de privacidad.

Semana 2: distribución y aprendizaje.
- Instalación sin pasos raros (hoy es un APK por link). Prueba cerrada en Google Play: las cuentas personales creadas después del 13/11/2023 necesitan 12 testers inscriptos 14 días seguidos antes de pedir producción (leído en la ayuda de Play Console; ver `docs/investigacion/notas/verificacion_estrategia.md`).
- De 5 a 10 personas reales, con una llamada corta de 15 minutos al inicio y otra a la semana 2.
- Registrar qué dicen, qué dejan de usar y dónde se traban.

No construir todavía: cuentas con usuario y clave, sincronización entre dispositivos, suscripción, iOS, red social, inteligencia artificial en la app.

La estimación de "dos semanas" es optimista: lo que limita es conseguir y entrevistar usuarios, no programar (ver `desafios.md`).

## 6. Qué sacar o esconder para otros usuarios

- Editor de texto: modo avanzado; el camino normal es elegir un plan y tocar casillas.
- Lab, Semana y Progreso: conservar solo lo que mueva alguna apuesta de la sección 4.

## 7. Riesgos de entrada

- **Responsabilidad médica:** una app que sugiere ejercicios a personas con una condición cardíaca puede tener implicancias legales y regulatorias [sin resolver: ver `desafios.md` sección 8 punto 5]. Mitigación: no prometer beneficios médicos, catálogo con revisión profesional, límites de seguridad fijos, aviso visible.
- **Privacidad:** hoy todo es local y eso es una ventaja. Medir implica enviar algo: solo con consentimiento y sin datos personales.
- **Evidencia:** datos e hitos con fuente y nivel de evidencia; lo observacional dice "se asocia con". Mantenerlo.

## 8. Cómo conseguir usuarios sin presupuesto

- Grupo chico de personas cercanas con el mismo perfil (compañeros de trabajo, familia, grupos de espalda o postura).
- Contenido breve y compartible: "el dato del día", siempre con fuente.
- Que un profesional (kinesiólogo, médico del deporte) revise un plan y lo avale.
- [verificar] canales y costos reales antes de decidir.

## 9. Modelo de negocio (después de la retención)

Candidatos: gratis con planes pagos revisados por profesionales, o venta a profesionales que se la dan a sus pacientes. [verificar mercado y precios]

## 10. Decisiones que necesita el dueño

1. ¿Es un proyecto personal con más gente invitada, o un producto con intención de negocio? Cambia el nivel de cuidado legal.
2. ¿Qué segmento (A, B o C) se prueba primero?
3. ¿Hay un profesional de la salud dispuesto a revisar los planes?
4. ¿Cuánto tiempo por semana hay para hablar con usuarios?
5. Qué significa "la mejor app de hábitos": ¿más usuarios, mejor retención, mejores resultados de salud, o ser la mejor para un grupo concreto?
