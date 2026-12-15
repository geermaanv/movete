# Datos verificados: cómo sostener hábitos (para mostrar sobre todo el día después de un "no")

Fecha de verificación: 2026-12-15. Usuario objetivo: hombre de 56 años, Argentina, copy rioplatense.
Criterio: cada dato se verificó contra el abstract completo (Europe PMC / OpenAlex, que reproduce el abstract del editor) o contra el texto completo (Europe PMC / NCBI PMC). No se usaron snippets de buscadores.
Nivel de evidencia: **alta** = metaanálisis o ensayo grande con medición objetiva; **moderada** = ensayo/estudio longitudinal chico o metaanálisis con limitaciones; **indicios** = estudio exploratorio, observacional o extrapolado de otro contexto.

Nota de fuentes: PMC (pmc.ncbi.nlm.nih.gov) devolvía captcha y Wiley/UCL devolvían 403, así que el texto completo se leyó vía la API de Europe PMC (`/rest/{PMCID}/fullTextXML`) o NCBI E-utilities (`efetch db=pmc`), y los abstracts de editoriales cerradas vía OpenAlex (`api.openalex.org/works/doi:...`), que reproduce el abstract publicado.

---

## 1. Saltear un día no arruina el hábito (Lally et al.)

- **Frase app:** "Un día sin hacerlo no borra lo que venís construyendo: en un estudio, saltear una vez no cambió en nada la formación del hábito. Hoy seguís."
- **Alternativa:** "Formar un hábito lleva su tiempo: en promedio unos 2 meses, y para algunos bastante más. No es una carrera."
- **Evidencia:** moderada (estudio longitudinal, n=96, 82 analizados; el modelo ajustó bien en 39).
- **Cita:** Lally P, van Jaarsveld CHM, Potts HWW, Wardle J. How are habits formed: Modelling habit formation in the real world. *Eur J Soc Psychol* 2010;40(6):998–1009. doi:10.1002/ejsp.674 (online 2009).
- **URL consultada:** https://api.openalex.org/works/doi:10.1002/ejsp.674 (abstract completo). Wiley (403) y UCL Discovery (403) no se pudieron abrir.
- **Texto exacto del abstract:** "The time it took participants to reach 95% of their asymptote of automaticity ranged from 18 to 254 days [...] **Missing one opportunity to perform the behaviour did not materially affect the habit formation process.**"
- **Mediana de 66 días:** NO está en el abstract. Verificada de forma secundaria en el texto completo de Singh et al. 2024 (ver #2): "Lally et al. [...] reported that the median time to reach 95% automaticity was 66 days (range: 18 to 254 days)". No se pudo abrir el paper original para confirmar el 66 en primera mano.
- **Limitaciones:** voluntarios (población universitaria/joven en su mayoría), conductas simples (comer, beber, actividad) elegidas por cada uno, 12 semanas, autorreporte. "Una oportunidad perdida" ≠ varios días seguidos. No decir "21 días" (mito).

## 2. Metaanálisis 2024: tiempo para formar un hábito (59–66 días mediana, con mucha variación)

- **Frase app:** "La ciencia dice que un hábito de salud tarda en promedio unos 2 meses en volverse automático, y en algunas personas mucho más. Si hoy cuesta, es normal."
- **Frase app 2:** "Los hábitos que uno mismo elige tienden a pegar más fuerte que los impuestos. Este lo elegiste vos."
- **Frase app 3 (si el hábito es de mañana):** "Los hábitos de la mañana suelen afianzarse más: en un estudio, estirar a la mañana se volvió hábito antes que a la noche."
- **Evidencia:** moderada (revisión sistemática + metaanálisis, 20 estudios, 2601 participantes; la mayoría con alto riesgo de sesgo).
- **Cita:** Singh B, Murphy A, Maher C, Smith AE. Time to Form a Habit: A Systematic Review and Meta-Analysis of Health Behaviour Habit Formation and Its Determinants. *Healthcare (Basel)* 2024;12(23):2488. doi:10.3390/healthcare12232488. PMCID PMC11641623.
- **URL consultada:** https://www.ebi.ac.uk/europepmc/webservices/rest/PMC11641623/fullTextXML (texto completo).
- **Texto:** "median or mean times to reach habit formation, ranging from 59-66 days (median) and 106-154 days (means), with substantial individual variability (4-335 days)"; "morning practices and self-selected habits generally exhibiting greater strength"; Fournier et al.: estiramiento diario 106 días (mañana) vs 154 días (noche) de media.
- **Limitaciones:** edad media de los estudios 21,5–73,5 años (incluye adultos mayores, bien para el usuario). Pocos estudios; lo de "mañana" viene de un solo estudio (estiramientos) y lo de "elegido por uno" de otro.

## 3. Volver después de faltar es lo que más funcionó (megaestudio de gimnasios, Milkman et al. 2021, Nature)

- **Frase app:** "En un estudio con más de 61.000 socios de gimnasios, lo que mejor funcionó fue premiar la vuelta después de faltar. Lo importante no es no fallar: es volver."
- **Evidencia:** alta (megaestudio aleatorizado, n=61.293, 54 intervenciones, visitas medidas objetivamente por check-in).
- **Cita:** Milkman KL, Gromet D, Ho H, et al. Megastudies improve the impact of applied behavioural science. *Nature* 2021;600:478–483. doi:10.1038/s41586-021-04128-4. PMCID PMC8822539.
- **URL consultada:** https://www.ebi.ac.uk/europepmc/webservices/rest/PMC8822539/fullTextXML (texto completo) + abstract en Europe PMC.
- **Texto:** "the top-performing intervention offered microrewards for returning to the gym after a missed workout"; "a bonus of 125 points (US$0.09) for returning to the gym after a missed workout produced an estimated 0.40 more weekly gym visits per participant (a 27% increase in exercise) compared with the placebo control".
- **Limitaciones:** socios de una cadena de gimnasios de EE.UU. (24 Hour Fitness), programa de 4 semanas; los autores advierten que los efectos de los "mejores" probablemente estén inflados (selección del máximo); solo 8% de las intervenciones mostró efecto medible después de terminar el programa. El incentivo era un premio chico (centavos), no "la vuelta" en sí.
- **Uso en app:** justifica un mensaje/celebración especial el día que el usuario vuelve tras un "no" ("¡Volviste!").

## 4. Plan "si pasa X, hago Y" (intenciones de implementación)

- **Frase app:** "Un truco con mucha evidencia: decidir de antemano 'cuando pase X, hago Y' (ej.: 'después del desayuno, salgo a caminar'). Ayuda a pasar de la intención a la acción."
- **Evidencia:** alta para metas en general; moderada (efecto pequeño-mediano) para actividad física.
- **Citas:**
  - Gollwitzer PM, Sheeran P. Implementation intentions and goal achievement: A meta-analysis of effects and processes. *Adv Exp Soc Psychol* 2006;38:69–119. doi:10.1016/S0065-2601(06)38002-1. → d = 0,65 (IC 95% 0,6–0,7), "medium to large". **Verificado de forma secundaria** en el texto completo de Wang, Wang & Gai 2021 (*Front Psychol*, PMC8149892): https://www.ebi.ac.uk/europepmc/webservices/rest/PMC8149892/fullTextXML. El capítulo original no tiene abstract accesible (OpenAlex sin abstract, editorial cerrada).
  - Bélanger-Gravel A, Godin G, Amireault S. A meta-analytic review of the effect of implementation intentions on physical activity. *Health Psychol Rev* 2013;7(1):23–54 (online 2011). doi:10.1080/17437199.2011.560095. URL: https://api.openalex.org/works/doi:10.1080/17437199.2011.560095 (abstract). → 26 estudios; efecto 0,31 (IC 0,11–0,51) post-intervención y 0,24 (0,13–0,35) en el seguimiento; más efectivo cuando el plan incluye manejo de obstáculos.
  - El mismo texto de Wang 2021 cita a Presseau et al. 2017: en conductas de salud medidas objetivamente, d entre 0,14 y 0,37.
- **Limitaciones:** el 0,65 mezcla todo tipo de metas (no solo salud) y muchos estudios con estudiantes; para actividad física el efecto es más chico. No exagerar ("duplica", etc.).
- **Frase app (obstáculos, apoyada por Bélanger-Gravel):** "Pensar qué vas a hacer si aparece un obstáculo (lluvia, cansancio) hace que el plan funcione mejor."

## 5. Engancharlo a algo que ya hacés (rutina como disparador)

- **Frase app:** "Atar el hábito a algo que ya hacés todos los días (el mate, el desayuno) funciona tan bien como ponerle una hora fija."
- **Frase app 2:** "En un estudio, quienes usaban el hilo dental *después* de cepillarse formaron un hábito más fuerte que quienes lo hacían antes. El orden importa: poné lo nuevo después de algo que ya hacés."
- **Evidencia:** moderada (Keller: ECA n=192, 18–77 años) / indicios (Judah: exploratorio n=50).
- **Citas:**
  - Keller J, Kwasnicka D, Klaiber P, Sichert L, Lally P, Fleig L. Habit formation following routine-based versus time-based cue planning: A randomized controlled trial. *Br J Health Psychol* 2021;26(3):807–824. doi:10.1111/bjhp.12504. URL: https://api.openalex.org/works/doi:10.1111/bjhp.12504 (abstract). → mediana 59 días hasta el pico de automaticidad (entre quienes lo lograron); rutina vs hora: "similarly effective"; "Repeated plan enactment was a key predictor for automaticity."
  - Judah G, Gardner B, Aunger R. Forming a flossing habit: An exploratory study of the psychological determinants of habit formation. *Br J Health Psychol* 2013;18(2):338–353 (online 2012). doi:10.1111/j.2044-8287.2012.02086.x. URL: https://api.openalex.org/works/doi:10.1111/j.2044-8287.2012.02086.x (abstract). → "Those who flossed after brushing (rather than before) tended to form stronger flossing habits and, at 8-month follow-up, had stronger habits and flossed more frequently."
- **Limitaciones:** Keller fue sobre una conducta de alimentación; Judah es exploratorio, n=50, y dice "tended to". Usar "en un estudio".

## 6. El contexto estable (misma hora / misma rutina) se asocia con hábitos más fuertes

- **Frase app:** "Hacerlo a la misma hora o en el mismo momento del día ayuda a que se vuelva automático."
- **Evidencia:** moderada (metaanálisis 2026, 14 estudios, n=6069; correlaciones chicas).
- **Cita:** Zhu L, Tao Y, Zhou B, et al. Not all cues are equal: A systematic review and three-level meta-analysis of context consistency, physical activity and habit strength. *Appl Psychol Health Well Being* 2026. doi:10.1111/aphw.70204. PMCID PMC13467471. URL: Europe PMC REST search (abstract, resultType=core).
- **Texto:** consistencia del contexto correlaciona con actividad física (r = 0,11) y con fuerza del hábito (r = 0,20); "temporal and routine cues emerging as key targets".
- **Base teórica (no para mostrar como dato numérico):** Wood W, Neal DT. A new look at habits and the habit-goal interface. *Psychol Rev* 2007;114(4):843–863. doi:10.1037/0033-295X.114.4.843 (abstract vía OpenAlex): "habit associations accrue slowly and do not shift appreciably with current goal states or infrequent counterhabitual responses" → apoya que un fallo aislado no deshace la asociación. Lally P, Gardner B. Promoting habit formation. *Health Psychol Rev* 2013;7(sup1):S137–S158. doi:10.1080/17437199.2011.603640 (abstract vía OpenAlex): revisión narrativa, hábito = repetición en contexto constante.
- **Limitaciones:** correlacional, efectos chicos.

## 7. Gimnasio nuevo: ~4 veces por semana durante ~6 semanas; simple y disfrutable ayuda

- **Frase app:** "En personas que recién empezaban en el gimnasio, el hábito de entrenar apareció con unas 4 sesiones por semana durante 6 semanas. Lo simple y lo que se disfruta pega más."
- **Evidencia:** indicios-moderada (longitudinal observacional, n=111, 12 semanas).
- **Cita:** Kaushal N, Rhodes RE. Exercise habit formation in new gym members: a longitudinal study. *J Behav Med* 2015;38(4):652–663. doi:10.1007/s10865-015-9640-7. URL: Europe PMC REST search (abstract, PMID 25851609).
- **Texto:** "exercising for at least four bouts per week for 6 weeks was the minimum requirement to establish an exercise habit"; consistencia (β=.21), baja complejidad (β=.19), entorno (β=.17) y disfrute (β=.13) predijeron la formación del hábito.
- **Limitaciones:** socios nuevos de gimnasio en Canadá, autorreporte; no es causal. Si el hábito del usuario no es gimnasio, usar solo la parte "simple y disfrutable".

## 8. Anotar / registrar el progreso ayuda (auto-monitoreo)

- **Frase app:** "Marcar cada día cómo te fue ya es parte del hábito: registrar el progreso ayuda a cumplir metas, y más si queda anotado."
- **Frase app 2 (después de un "no"):** "Anotar el 'no' también suma: registrar con honestidad es una de las herramientas que mejor funcionan."
- **Evidencia:** alta.
- **Citas:**
  - Harkin B, Webb TL, Chang BPI, et al. Does monitoring goal progress promote goal attainment? A meta-analysis of the experimental evidence. *Psychol Bull* 2016;142(2):198–229. doi:10.1037/bul0000025. URL: https://api.openalex.org/works/doi:10.1037/bul0000025 (abstract). → 138 estudios, N=19.951; logro de metas d+ = 0,40 (IC 0,32–0,48); efecto mayor "when the information was physically recorded" y cuando se reportaba o hacía público.
  - Michie S, Abraham C, Whittington C, McAteer J, Gupta S. Effective techniques in healthy eating and physical activity interventions: A meta-regression. *Health Psychol* 2009;28(6):690–701. doi:10.1037/a0016136. URL: https://api.openalex.org/works/doi:10.1037/a0016136 (abstract). → 122 evaluaciones, N=44.747; el auto-monitoreo fue la técnica que más heterogeneidad explicó (13%); combinado con otra técnica de control: 0,42 vs 0,26.
- **Limitaciones:** Harkin mezcla todo tipo de metas; Michie es meta-regresión (asociación entre componentes y efecto, no prueba directa).

## 9. Comienzos nuevos: lunes, principio de mes, cumpleaños (fresh start effect)

- **Frase app (lunes / día 1 del mes):** "Arranca una semana nueva: los estudios muestran que las fechas de 'comienzo' (lunes, principio de mes, un cumpleaños) dan un empujón extra para retomar."
- **Evidencia:** moderada (3 estudios de campo archivísticos, correlacionales).
- **Cita:** Dai H, Milkman KL, Riis J. The Fresh Start Effect: Temporal Landmarks Motivate Aspirational Behavior. *Manag Sci* 2014;60(10):2563–2582. doi:10.1287/mnsc.2014.1901. URL: https://api.openalex.org/works/doi:10.1287/mnsc.2014.1901 (abstract).
- **Texto:** búsquedas de "diet", visitas al gimnasio y compromisos con metas "all increase following temporal landmarks (e.g., the outset of a new week, month, year, or semester; a birthday; a holiday)"; los hitos "relegate past imperfections to a previous period".
- **Limitaciones:** datos de EE.UU. (universitarios en el estudio del gimnasio), observacional. Ojo: NO usar para sugerir "esperá al lunes" — usarlo solo cuando el día de retomar coincide con un inicio.

## 10. Un tropiezo no es un fracaso: cómo lo interpretás importa (efecto de violación de la abstinencia)

- **Frase app:** "Un 'no' es un tropiezo, no un fracaso. Quien lo ve como algo puntual ('hoy se complicó') retoma mucho más fácil que quien piensa 'no tengo voluntad'."
- **Evidencia:** indicios para hábitos de salud (modelo clínico bien establecido en adicciones, extrapolado).
- **Cita:** Larimer ME, Palmer RS, Marlatt GA. Relapse prevention: An overview of Marlatt's cognitive-behavioral model. *Alcohol Res Health* 1999;23(2):151–160. PMCID PMC6760427. URL: https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pmc&id=6760427 (texto completo).
- **Texto:** "the progression from lapse to relapse is not inevitable"; quienes atribuyen el desliz a fallas personales sienten culpa que puede llevar a más consumo; quienes lo atribuyen a factores "stable, global, internal [...] (e.g., 'I have no willpower...')" abandonan más que quienes lo atribuyen a no haber sabido manejar una situación puntual, y estos últimos aprenden de ello.
- **Limitaciones:** contexto de alcohol/adicciones; es un artículo de revisión del modelo, no un ensayo. El término "what-the-hell effect" (dietas) NO se verificó en fuente primaria.

## 11. Tratarse con amabilidad después de un desliz ayuda (autocompasión)

- **Frase app:** "Después de un 'no', tratarte con la misma amabilidad que a un amigo ayuda a retomar. Hay estudios que lo muestran."
- **Evidencia:** moderada (metaanálisis chico correlacional) + indicios experimentales.
- **Citas:**
  - Adams CE, Leary MR. Promoting self-compassionate attitudes toward eating among restrictive and guilty eaters. *J Soc Clin Psychol* 2007;26(10):1120–1144. doi:10.1521/jscp.2007.26.10.1120. URL: https://api.openalex.org/works/doi:10.1521/jscp.2007.26.10.1120 (abstract). → la inducción de autocompasión "reduced distress and attenuated eating following the preload among highly restrictive eaters". Experimento con mujeres universitarias.
  - Sirois FM, Kitner R, Hirsch JK. Self-compassion, affect, and health-promoting behaviors. *Health Psychol* 2015;34(6):661–669. doi:10.1037/hea0000158. URL: https://api.openalex.org/works/doi:10.1037/hea0000158 (abstract). → 15 muestras, N=3.252; autocompasión asociada a más conductas saludables (alimentación, ejercicio, sueño, estrés), r promedio = .25 (efecto chico).
- **Limitaciones:** Adams & Leary: mujeres universitarias, comida, una sola sesión de laboratorio. Sirois: correlacional, autorreporte. No afirmar causalidad fuerte.

## 12. Cortar una racha larga no termina con el hábito (corredores "streakers")

- **Frase app:** "En un estudio con corredores que cortaron rachas de más de 100 días seguidos, todos los que podían físicamente siguieron corriendo, y la mayoría empezó otra racha."
- **Evidencia:** indicios (cualitativo, n=17).
- **Cita:** Ingalls EE, Larade N, Ozakinci G, Tymowski-Gionet G, Fleig L, Dombrowski SU. The dark side of streaking: Examining the backfire potential of run streaking in recreational runners who broke a long-term streak. *PLoS One* 2026. doi:10.1371/journal.pone.0317254. PMCID PMC13196939. URL: Europe PMC REST search (abstract).
- **Texto:** "All physically capable runners continued to run regularly with most starting a new streak"; también: cortar la racha puede dar tristeza/enojo a corto plazo, más en quienes están muy apegados a la racha; "No long-term negative consequences were reported."
- **Limitaciones:** muestra chica, autoseleccionada, corredores muy comprometidos. Implicancia de diseño: no dramatizar la racha rota; mostrar el acumulado total además de la racha.

## 13. Empezar chico / simple

- **Frase app:** "Si hoy cuesta, hacé una versión más corta. Lo simple es más fácil de repetir, y la repetición es lo que forma el hábito."
- **Evidencia:** indicios (indirecta).
- **Apoyo verificado:** Kaushal & Rhodes 2015 (#7): baja complejidad conductual predijo la formación del hábito (β=.19). Keller 2021 (#5): "Repeated plan enactment was a key predictor for automaticity". Beeken RJ et al. A brief intervention for weight control based on habit-formation theory delivered through primary care: results from a randomised controlled trial. *Int J Obes* 2017;41(2):246–254. doi:10.1038/ijo.2016.206 (abstract vía OpenAlex): folleto "Ten Top Tips" de conductas simples basadas en hábitos → −0,87 kg más que atención habitual a 3 meses (IC −1,47 a −0,27); a 24 meses el grupo control había perdido un peso similar. Efecto modesto.
- **B.J. Fogg / "Tiny Habits":** libro de divulgación, NO revisado por pares. No se encontró un ECA revisado por pares del método "Tiny Habits" propiamente dicho. No citarlo como evidencia científica.

---

## NO VERIFICADO / descartado

- **"21 días para formar un hábito":** mito; contradicho por Lally 2010 y Singh 2024. No usar.
- **Mediana de 66 días en la fuente original:** verificada solo de forma secundaria (Singh 2024, texto completo). El paper de Lally no se pudo abrir (Wiley/UCL 403). Usar "unos 2 meses" en el copy.
- **Gollwitzer & Sheeran 2006, "94 tests / >8000 participantes":** NO VERIFICADO (no se encontró abstract ni texto completo). El d = 0,65 sí se verificó de forma secundaria.
- **"What-the-hell effect" (Cochran & Tesser 1996; Polivy & Herman en dietas):** NO VERIFICADO en fuente primaria. Usar el concepto de efecto de violación de abstinencia (#10) en su lugar.
- **Gardner, Lally & Wardle 2012, "Making health habitual" (BJGP, PMC3505409):** el editor no permite descargar el texto completo en XML; PMC web devolvió captcha. Contenido NO VERIFICADO (solo título/metadata).
- **Ensayos revisados por pares del método "Tiny Habits" de Fogg:** no encontrados.

## Sugerencia de uso en la app

- Día después de un "no": rotar #1, #3, #10, #11, #12, #8-frase2.
- Lunes / día 1 del mes / cumpleaños: #9.
- Al configurar un hábito: #4, #5, #6, #13, #2-frase2.
- Hitos (día 14, 30, 60, 66+): #2, #7 (si es actividad física), #1-alternativa.
- Tono: siempre "en un estudio" / "los estudios muestran", nunca "tenés que"; sin porcentajes inflados.
