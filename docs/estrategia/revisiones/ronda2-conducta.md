# Ronda 2 · Revisión conductual de la motivación de movete

Rótulos: **[L]** respaldado por lo que leí en `docs/investigacion/` (fuentes de segunda mano, las del repo, no reabiertas); **[H]** hipótesis mía. No abrí páginas nuevas.

## 1. Las 7 fallas más serias

1. **El dato del día está condicionado al desempeño.** `reveal()` lo destapa solo al llegar a la meta. `ciencia_motivacion.md` §7 [L] advierte que premios esperados y contingentes funcionan como controlantes (Deci 1999, discutido por Cameron y Pierce) y recomienda que el contenido esté siempre disponible. Que un dato informativo socave es [H]: no se probó.
2. **Meta móvil con trinquete.** "Mediana de 28 días + 1" sube cada vez que cumplís. [H] El éxito sostenido te sube la vara hasta el techo (todo verde). Además la mediana ignora los días en cero: sobreestima el día típico real.
3. **Reentrada punitiva.** Con menos de 7 días con verde en 28 (tras una pausa o un viaje), la meta pasa a `ceil(M/2)+1`. [H] Volvés y la vara está más alta que tu mínimo. Milkman 2021 [L] mostró que lo mejor es premiar la vuelta; acá no hay nada que la premie.
4. **"Todo verde" como incentivo único, binario.** Una casilla "no" a las 10 h vuelve imposible el negro del día. [H] Es la estructura del efecto "qué más da". El repo no tiene evidencia primaria de ese efecto en ejercicio (`sostener_habitos.md`: "NO VERIFICADO").
5. **Se renuncia a la parte de las rachas que sí funciona, y se destaca lo roto.** Silverman y Barasch 2023 [L]: la racha intacta aumenta el compromiso; destacar la rota lo baja. La tarjeta "Un día que no" y "tramos más largos" ponen foco en cortes. "Sin rachas" es preferencia, no hallazgo (`desafios.md` §2.3).
6. **Los hitos prometen efectos con una dosis que no es la del estudio.** "Día 56: postura" se cuenta en días en verde acumulados; los ensayos [L] hablan de 8 semanas de programa. Lally 2010 [L]: quienes eran muy inconsistentes no formaron hábito, y el 66 es un promedio con rango enorme. [H] Un hito sin efecto sentido genera desilusión.
7. **Novedad finita y registro tardío.** Con 12 fichas y 11 frases de sostén, `dayNumber % largo` repite en ~2 semanas. HeartSteps [L]: el efecto de sugerencias decae en 2–4 semanas. Y la app mide después: el aviso nocturno invita a marcar en bloque, y la evidencia de snacks [L] es de bloques repetidos en el día. [H] Marcar puede reemplazar moverse; "salteado" permite inflar el verde y el %.

[H] El "% del año" oscila en enero y en diciembre ya no se mueve.

## 2. Experimentos baratos

- Con tu log: ¿marcás más al día siguiente tras superar la meta o tras no superarla? Cero desarrollo.
- Semanas A/B con el Lab que ya existe: dato siempre visible vs. gateado (hacen falta 6 pares para llegar a "clara", según `DISEÑO.md`).
- Dos semanas con meta fija vs. móvil.
- Ocultar el % del año en semanas alternas y anotar qué sentís al abrir.
- Tres personas: "¿qué entendés de esta casilla?" y "¿qué hacés tras un no?".

## 3. Cinco cambios de diseño

1. Dato del día siempre disponible con un toque; llegar a la meta suma un segundo dato, no lo habilita.
2. Meta = tu mínimo estable, sin trinquete; tras una pausa, 1 verde. Primer verde tras faltar: marca distinta ("volviste"), el mecanismo mejor respaldado [L].
3. Contar por **semanas con ≥5 de 7** y mostrar tramos solo cuando están vivos; jamás los rotos.
4. Hitos en semanas de práctica con la dosis del estudio, sin teaser promisorio; los observacionales, como "se asocia con". Ampliar el pool o espaciar los datos.
5. Registrar al hacer (un toque rápido) y no solo a la noche; separar "salteado" de "no pude" en el log para detectar inflado.

## 4. Qué quitaría

- El % del año de la casilla (reemplazar por "esta semana: 4 de 7").
- "Próximos hitos: en N verdes más": es una meta acumulativa de cuenta regresiva.
- La tarjeta automática "Un día que no": dejarla a pedido, dentro del detalle.
- "Tramos más largos" del detalle.
- El gateo del dato (falla 1).
