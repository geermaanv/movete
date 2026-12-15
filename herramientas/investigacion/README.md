# Herramientas de investigación

Scripts que se usaron para verificar fuentes (Europe PMC, OpenAlex). Las descargas van a `$EP_DIR` (por defecto `/tmp/ep`), fuera del repo.

- `q.sh "consulta" nombre [n]`: busca en Europe PMC.
- `ft.sh PMCID ancho palabras…`: baja el texto completo y muestra los fragmentos que coinciden.
- `oa.py DOI|consulta`: metadatos en OpenAlex.
- `grab.py archivo ancho palabras…`: extrae fragmentos de un XML/HTML.
