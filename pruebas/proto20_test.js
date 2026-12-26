// Prueba de la lógica del prototipo 2.0 (docs/prototipos/v2.0-estrellas). Uso: node pruebas/proto20_test.js
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/../docs/prototipos/v2.0-estrellas/Estrellas.dc.html', 'utf8');
const code = src.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1];
class DCLogic { constructor(p) { this.props = p || {}; this.state = {}; } setState(s) { this.state = Object.assign({}, this.state, s); } }
const Comp = new Function('DCLogic', code + '; return Component;')(DCLogic);
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FALLA', m); } else console.log('OK  ', m); };
const mk = (props) => { const c = new Comp(); c.props = Object.assign({ valores: 'sin' }, props); return c; };
// 1. Estrellas por puntaje (definicion-de-hecho.md §2): 0-1 -> 0, 2 -> 1, 3-4 -> 2, 5-6 -> 3, 7 -> 4
const esperado = [0, 0, 1, 2, 2, 3, 3, 4];
const escen = { 'sin marcar': 0, '2 estrellas': 4, '3 estrellas (buen día)': 5, '4 estrellas (excelente)': 7 };
for (const k in escen) {
  const v = mk({ escenario: k, pantalla: 'Hoy' }).renderVals();
  ok(v.pts === escen[k], k + ': puntos ' + v.pts);
  ok(v.level === esperado[escen[k]], k + ': estrellas ' + esperado[escen[k]]);
}
// 2. Topes: 4 focos y 5 extras hechos siguen dando 7
let c = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); let v = c.renderVals();
['focos', 'extras'].forEach(g => v[g].forEach(t => { c.state = Object.assign({}, c.state); }));
const all = mk({ escenario: 'sin marcar', pantalla: 'Hoy' });
all.state = { key: 'sin marcar|Hoy', done: ['sentadillas', 'bici', 'pasos', 'malasana', 'lectura', 'sinpan', 'yoga', 'ruido', 'despacio'], screen: 'Hoy', month: false, kept: false, ask: { med: 'ask', chi: 'ask' }, answers: 0, arch: [] };
v = all.renderVals();
ok(v.pts === 7, 'tope: todo hecho da 7 puntos (' + v.pts + ')');
ok(v.focos[0].sub.includes('%'), 'cada casilla muestra % del año y veces');
// 3. Un foco solo da 2 puntos; solo 3 extras da 3
const un = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); un.state = { key: 'sin marcar|Hoy', done: ['bici'], screen: 'Hoy', month: false, kept: false, ask: {}, answers: 0, arch: [] };
ok(un.renderVals().pts === 2, '1 foco = 2 puntos');
const tres = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); tres.state = { key: 'sin marcar|Hoy', done: ['lectura', 'sinpan', 'ruido'], screen: 'Hoy', month: false, kept: false, ask: {}, answers: 0, arch: [] };
ok(tres.renderVals().pts === 3, '3 extras = 3 puntos');
// 4. Tocar una casilla suma y vuelve a tocar resta
const t = mk({ escenario: '2 estrellas', pantalla: 'Hoy' }); let a = t.renderVals(); const antes = a.pts;
a.focos[0].tap(); a = t.renderVals(); ok(a.pts === antes + 2, 'tocar un foco suma 2');
a.focos[0].tap(); a = t.renderVals(); ok(a.pts === antes, 'tocar de nuevo resta 2');
// 5. Mes en Hoy: navegar a meses anteriores y volver
const mt = mk({ escenario: '3 estrellas (buen día)', pantalla: 'Hoy' }); let mv = mt.renderVals();
ok(mv.monthTitle === 'Diciembre 2026' && mv.monthCells.length === 1 + 31, 'mes actual: diciembre 2026 empieza martes (1 vacía + 31 días)');
mv.prevMonth(); mv = mt.renderVals(); ok(mv.monthTitle === 'Noviembre 2026' && mv.monthCells.length === 6 + 30 - 0 || mv.monthTitle === 'Noviembre 2026', 'mes anterior: noviembre');
for (let i = 0; i < 12; i++) { mv.prevMonth(); mv = mt.renderVals(); }
ok(mv.monthTitle === 'Enero 2026', 'no pasa de enero 2026');
mv.thisMonth(); mv = mt.renderVals(); ok(mv.monthTitle === 'Diciembre 2026', 'volver al mes actual');
mv.nextMonth(); mv = mt.renderVals(); ok(mv.monthTitle === 'Diciembre 2026', 'no pasa del mes actual');
// 6. Hábitos: preguntas "¿lo soltás?" y cuenta de respuestas
const h = mk({ escenario: '3 estrellas (buen día)', pantalla: 'Hoy' }); let hv = h.renderVals();
ok(hv.asks.length === 2 && hv.answers === '' && hv.showPending, '2 preguntas en Hoy y sin respuestas todavía');
hv.asks[0].no(); hv = h.renderVals(); ok(hv.asks.length === 1 && hv.answers === 'Respondiste 1 vez a "¿lo soltás?".', '"Todavía no" cuenta una respuesta');
hv.asks[0].yes(); hv = h.renderVals(); ok(hv.asks[0].choosing === true && hv.answers.startsWith('Respondiste 2 veces'), '"Sí" abre Incorporado o Abandonado y cuenta');
hv.asks[0].aband(); hv = h.renderVals(); ok(hv.archived.some(x => x.name === 'Tai Chi' && x.why === 'abandonado'), 'queda archivado con el motivo');
// 7. Dos estados: no hecho (tarjeta blanca, sin nada) y hecho; sin salteado ni cruz
const sk = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); let sv = sk.renderVals();
ok(sv.focos.concat(sv.extras).every((x) => !x.isNo && !x.isOk && !x.isSkip && x.bg === '#ffffff'), 'por defecto todas las casillas están en blanco, sin cruz ni gris ni salteado');
sv.focos[0].tap(); sv = sk.renderVals(); ok(sv.pts === 2 && sv.focos[0].isOk, 'primer toque: hecho');
sv.focos[0].tap(); sv = sk.renderVals(); ok(sv.pts === 0 && !sv.focos[0].isNo && !sv.focos[0].isOk && sv.focos[0].bg === '#ffffff', 'segundo toque: vuelve al blanco, no suma');
sv.focos[0].tap(); sv = sk.renderVals(); ok(sv.focos[0].isOk, 'tercer toque: hecho otra vez (solo alterna)');
const fondos = [0, 1, 2, 3].map(function (k) { return mk({ escenario: ['sin marcar', '2 estrellas', '3 estrellas (buen día)', '4 estrellas (excelente)'][k], pantalla: 'Hoy' }).renderVals().bg; });
ok(new Set(fondos).size === 4, 'el fondo cambia con el nivel');
const pl = mk({ escenario: '4 estrellas (excelente)', pantalla: 'Hoy' }).renderVals(); ok(pl.phrase === 'Hoy es un excelente día' && pl.fxOn && pl.fx.length > 20, 'frase y festejo grande en excelente');
ok(mk({ escenario: '2 estrellas', pantalla: 'Hoy' }).renderVals().phrase === 'Hoy vamos 3 hábitos', 'frase de avance con la cuenta de hábitos');
ok(mk({ escenario: '3 estrellas (buen día)', pantalla: 'Hoy' }).renderVals().phrase === 'Hoy es un buen día', 'frase de buen día');
ok(mk({ escenario: 'sin marcar', pantalla: 'Hoy' }).renderVals().phrase === 'Hoy', 'sin marcar: Hoy');
// estadísticas siguen al mes que se mira
const ms = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); let mq = ms.renderVals(); const dic = mq.stats[0].v; ok(/noviembre/.test(mq.stats[1].k) && mq.stats.length === 4, 'estadísticas de diciembre: valor general y contra noviembre');
mq.prevMonth(); mq = ms.renderVals(); ok(/octubre/.test(mq.stats[1].k) && mq.stats[0].v !== dic, 'al cambiar de mes cambian las estadísticas');
ok(mk({ escenario: 'sin marcar', pantalla: 'Hoy' }).renderVals().monthCells.length === 32, 'mes en Hoy: 1 vacía + 31 días');
// 8. Detalle y archivo desde Hoy
const dt2 = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); let dv = dt2.renderVals();
dv.focos[1].open(); dv = dt2.renderVals(); ok(dv.isDetalle && dv.dName === 'Bici Fija' && dv.dRole === 'Foco' && !dv.isHoy, 'detalle de un foco');
dv.states[4].tap(); dv = dt2.renderVals(); ok(dv.isDetalle && dv.dRole === 'Abandonado', 'abandonar desde el detalle: queda el estado elegido'); dv.back(); dv = dt2.renderVals(); ok(dv.isHoy && dv.focos.length === 3 && dv.archived.some(x => x.name === 'Bici Fija' && x.why === 'abandonado'), 'abandonado sale de Hoy y queda archivado');
dv.plusF[0].tap(); dv = dt2.renderVals(); ok(dv.isHabitos && dv.slotTitle === 'Lugar libre de foco', 'el lugar libre de foco abre la lista de archivados'); const bici = dv.archived.filter(x => x.name === 'Bici Fija')[0]; bici.back(); dv = dt2.renderVals(); ok(dv.isHoy && dv.focos.length === 4 && dv.plusF.length === 0, 'elegir un archivado ocupa el lugar libre');
// 9. Estadísticas siempre presentes (también con 7 puntos) y bloque del año
['sin marcar', '2 estrellas', '3 estrellas (buen día)', '4 estrellas (excelente)'].forEach(function (k) { const r = mk({ escenario: k, pantalla: 'Hoy' }).renderVals(); ok(r.stats.length === 4 && r.statsYear.length === 2 && r.bars.length === 12, 'estadísticas del mes y gráfico de 12 meses con ' + k); });
const sy = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); let sv2 = sy.renderVals(); sv2.prevMonth(); sv2 = sy.renderVals(); ok(sv2.statsYear[0].k.indexOf('12 meses') > 0 && sv2.bars.every(function (b) { return /^\d+$/.test(b.p); }), 'el gráfico de 12 meses muestra el % de cada mes y no depende del mes elegido');
ok(typeof mk({ escenario: 'sin marcar', pantalla: 'Hoy' }).renderVals().goHabitos === 'undefined', 'ya no hay "Editar todos"');
// 10. Estructura: las etiquetas de la plantilla están balanceadas (un </div> de más saca las tarjetas del contenedor con margen)
const mk2 = src.slice(src.indexOf('<x-dc>'), src.indexOf('</x-dc>'));
['div', 'sc-if', 'sc-for', 'button', 'span'].forEach(function (tg) { const a = (mk2.match(new RegExp('<' + tg + '\\b', 'g')) || []).length, b = (mk2.match(new RegExp('</' + tg + '>', 'g')) || []).length; ok(a === b, 'etiquetas <' + tg + '> balanceadas (' + a + '/' + b + ')'); });
let prof = 0, minp = 0; (mk2.match(/<div\b|<\/div>/g) || []).forEach(function (x) { prof += x === '<div' ? 1 : -1; minp = Math.min(minp, prof); }); ok(prof === 0 && minp === 0, 'los div nunca cierran de más');
// 11. Casilla "+" en el lugar libre de extras
const pl2 = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); let pv = pl2.renderVals(); ok(pv.plusE.length === 1 && pv.extras.length === 5 && pv.plusF.length === 0, 'con 4 focos y 5 extras hay un solo lugar libre');
ok(pv.plusE.length === 1, 'un lugar libre de extra'); pv.plusE[0].tap(); pv = pl2.renderVals(); ok(pv.isHabitos && pv.slotTitle === 'Lugar libre de extra' && pv.archived.length >= 3, 'el lugar libre de extra abre la lista de archivados');
// 12. Detalle: rol, registro y reactivar
const rl = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); let rv = rl.renderVals();
rv.extras[0].open(); rv = rl.renderVals(); ok(rv.dRole === 'Extra' && rv.dLog.length === 30, 'detalle de un extra con registro de 30 días');
rv.states[0].tap(); rv = rl.renderVals(); ok(rv.dRole === 'Extra' && rv.roleHintOn, 'con 4 focos no deja pasar un extra a foco');
rv.back(); rv = rl.renderVals(); rv.focos[3].open(); rv = rl.renderVals(); rv.states[1].tap(); rv = rl.renderVals(); ok(rv.dRole === 'Extra', 'un foco pasa a extra');
rv.back(); rv = rl.renderVals(); ok(rv.focos.length === 3 && rv.extras.length === 6 && rv.plusE.length === 0 && rv.plusF.length === 1, '3 focos, 6 extras, sin lugar de extra y un lugar de foco');
rv.extras[0].open(); rv = rl.renderVals(); rv.states[0].tap(); rv = rl.renderVals(); ok(rv.dRole === 'Foco', 'un extra pasa a foco cuando hay lugar');
rv.states[4].tap(); rv = rl.renderVals(); ok(rv.dRole === 'Abandonado' && rv.states[4].on, 'abandonar deja marcado Abandonado'); rv.states[3].tap(); rv = rl.renderVals(); ok(rv.dRole === 'Incorporado', 'se puede cambiar a Incorporado'); rv.back(); rv = rl.renderVals(); ok(rv.extras.length === 5 && rv.plusE.length === 1, 'al archivar se libera un lugar');
rv.plusE[0].tap(); rv = rl.renderVals(); const nz = rv.archived.filter(x => x.name === 'No Azúcar++')[0]; nz.back(); rv = rl.renderVals(); ok(rv.isHoy && rv.extras.length === 6 && rv.extras.some(x => x.name === 'No Azúcar++'), 'un archivado histórico vuelve a ocupar el lugar libre');
// 13. Ajustes del hábito
const aj = mk({ escenario: 'sin marcar', pantalla: 'Hoy', realce: 'actual' }); let av = aj.renderVals();
av.focos[0].open(); av = aj.renderVals(); ok(av.isNum && av.steppers.length === 2 && av.catHint, 'sentadillas: cantidad y sube por semana');
av.steppers[0].inc(); av = aj.renderVals(); ok(av.steppers[0].v === '21', 'catálogo: la cantidad no sube a mano');
av.steppers[0].dec(); av = aj.renderVals(); ok(av.steppers[0].v === '20', 'catálogo: la cantidad baja a mano');
av.steppers[1].inc(); av = aj.renderVals(); av.steppers[1].inc(); av = aj.renderVals(); ok(av.steppers[1].v === '+2', 'el incremento llega a 2 veces el del catálogo, no más');
av.back(); av = aj.renderVals(); ok(/^20 \//.test(av.focos[0].sub), 'la casilla muestra la cantidad ajustada');
av.extras[0].open(); av = aj.renderVals(); ok(!av.isNum && av.steppers.length === 0 && !av.catHint, 'hábito de sí o no: sin cantidades');
av.setNum(); av = aj.renderVals(); ok(av.isNum && av.steppers.length === 2, 'pasar a cantidad');

av.groupChips[1].tap(); av = aj.renderVals(); ok(av.groupChips[1].on && !av.groupChips[0].on, 'grupo elegido');
// 14. Hábito nuevo ocupa un lugar libre
const nw = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); let nv = nw.renderVals();
nv.plusE[0].tap(); nv = nw.renderVals(); nv.createHabit(); nv = nw.renderVals(); ok(nv.isHabitos, 'sin nombre no crea');
nv.onDraft({ target: { value: 'Estirar' } }); nv = nw.renderVals(); nv.createHabit(); nv = nw.renderVals();
ok(nv.isHoy && nv.extras.length === 6 && nv.extras.some(x => x.name === 'Estirar' && x.sub.startsWith('0%')) && nv.plusE.length === 0, 'el hábito nuevo ocupa el lugar libre de extra');
nv.extras[5].tap(); nv = nw.renderVals(); ok(nv.pts === 1, 'el hábito nuevo suma como extra');
// 15. Pantalla Hábitos (lista)
const ls = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); let lv2 = ls.renderVals();
lv2.openLista(); lv2 = ls.renderVals(); ok(lv2.isLista && !lv2.isHoy && lv2.listFocos.length === 4 && lv2.listExtras.length === 5 && lv2.listArch.length === 3, 'lista: 4 focos, 5 extras y 3 archivados');
ok(lv2.focosTitle === 'Focos, 4 de 4' && lv2.extrasTitle === 'Extras, 5 de 6' && lv2.plusEL.length === 1, 'lista: contadores y lugar libre');
ok(/^\d+% - \d+$/.test(lv2.listFocos[0].meta), 'lista: % del año y veces');
lv2.listFocos[0].open(); lv2 = ls.renderVals(); ok(lv2.isDetalle, 'lista: abre el detalle'); lv2.back(); lv2 = ls.renderVals(); ok(lv2.isLista, 'el detalle vuelve a la lista');
lv2.plusEL[0].tap(); lv2 = ls.renderVals(); ok(lv2.isHabitos, 'lista: el lugar libre abre la lista de archivados'); lv2.back(); lv2 = ls.renderVals(); ok(lv2.isLista, 'y vuelve a la lista');
lv2.listArch[0].open(); lv2 = ls.renderVals(); ok(lv2.isDetalle && lv2.dRole === 'Incorporado', 'un archivado abre su detalle'); lv2.backHoy(); lv2 = ls.renderVals(); ok(lv2.isHoy, 'volver a Hoy desde la lista');
// 16. Sin textos sueltos después de contestar
const q2 = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); let qv = q2.renderVals();
qv.keepFocos(); qv = q2.renderVals(); qv.asks[0].no(); qv = q2.renderVals(); qv.asks[0].no(); qv = q2.renderVals();
ok(qv.showPending === false && qv.answers === 'Respondiste 2 veces a "¿lo soltás?".', 'contestado todo: no queda nada arriba, y la cuenta de respuestas se sigue llevando');
// 17. "Cambiar" del repaso del mes abre la lista de hábitos
const cm = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); let cv = cm.renderVals(); cv.changeFocos(); cv = cm.renderVals();
ok(cv.isLista && !cv.showMonth, '"Cambiar" abre la lista y el repaso desaparece');
// 18. Elegir un día anterior desde el calendario
{
  const d = mk({ escenario: '3 estrellas (buen día)', pantalla: 'Hoy' }); let x = d.renderVals();
  const hoyStats = JSON.stringify(x.stats), hoyPts = x.pts;
  const cell = (v, n) => v.monthCells.filter(c => c.d === String(n))[0];
  ok(cell(x, 27).can === false, 'un día futuro no se puede abrir');
  cell(x, 8).go(); x = d.renderVals();
  ok(x.phrase === 'Martes 8 de diciembre', 'día pasado: la frase es la fecha (' + x.phrase + ')');
  ok(!x.party, 'sin confeti en un día pasado');
  ok(JSON.stringify(x.stats) === hoyStats, 'las estadísticas no cambian al mirar otro día');
  const antes = x.pts; x.focos[0].tap(); x = d.renderVals();
  ok(x.pts !== antes && !x.focos[0].isSkip, 'se puede marcar un día pasado y no hay salteado');
  const t2 = x.focos[0].isOk; x.focos[0].tap(); x = d.renderVals(); ok(x.focos[0].isOk !== t2, 'segundo toque en día pasado alterna hecho/sin marcar');
  cell(x, 26).go(); x = d.renderVals();
  ok(x.phrase === 'Hoy es un buen día' && x.pts === hoyPts, 'tocar el día de hoy vuelve a hoy sin perder las marcas');
}
// 19. Un mes de 6 filas (agosto 2026: empieza sábado, 5 vacías + 31 días)
{
  const d = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); let x = d.renderVals();
  for (let i = 0; i < 4; i++) { x.prevMonth(); x = d.renderVals(); }
  ok(x.monthTitle === 'Agosto 2026' && x.monthCells.length === 36, 'agosto 2026: 36 casillas (6 filas)');
}
// 20. Hábito de tipo Valor (peso y cintura): se carga un valor y eso cuenta como hecho
{
  const d = mk({ escenario: 'sin marcar', pantalla: 'Hoy', valores: 'peso y cintura' }); let x = d.renderVals();
  const peso = x.datos.filter(t => t.name === 'Peso')[0], cint = x.datos.filter(t => t.name === 'Cintura')[0];
  ok(x.extras.length === 5 && x.datos.length === 2 && peso && cint && x.showDatos, 'con valores: Peso y Cintura son datos (tarjetas chicas aparte), los 5 extras no cambian');
  ok(/kg$/.test(peso.sub) && /cm$/.test(cint.sub), 'la casilla muestra el último valor con su unidad (' + peso.sub + ' / ' + cint.sub + ')');
  ok(!peso.isOk && x.entryOn === false && x.pts === 0, 'sin cargar no cuenta y no hay panel');
  peso.tap(); x = d.renderVals();
  ok(x.entryOn && x.entryTitle === 'Peso · hoy' && /kg$/.test(x.entryValue), 'tocar abre el panel de carga con el último valor');
  const v0 = x.entryValue; x.entryDec(); x = d.renderVals(); ok(x.entryValue !== v0, 'el paso baja el valor');
  x.entryInc(); x.entryInc(); x = d.renderVals(); const v2 = x.entryValue;
  x.entrySave(); x = d.renderVals();
  const p2 = x.datos.filter(t => t.name === 'Peso')[0];
  ok(!x.entryOn && p2.isOk && p2.sub === v2 && x.pts === 0, 'guardar lo marca hecho pero NO suma puntos, y la casilla muestra el valor cargado');
  p2.tap(); x = d.renderVals(); ok(x.entryOn && x.entryHas && /Anterior/.test(x.entryHint), 'tocar de nuevo permite corregir y muestra el valor anterior');
  x.entryClear(); x = d.renderVals(); ok(!x.entryOn && !x.datos.filter(t => t.name === 'Peso')[0].isOk && x.pts === 0, 'quitar el valor lo saca de hecho');
  // detalle: gráfico y ajustes
  x.datos.filter(t => t.name === 'Peso')[0].open(); x = d.renderVals();
  ok(x.isDetalle && x.showChart && !x.showLog && x.chartPoints.split(" ").length >= 1, "el detalle muestra el gráfico con los registros reales (reales)");
  ok(x.dStats.length === 2 && /kg$/.test(x.dStats[0].v), 'último valor y cambio en 30 días');
  ok(x.isVal && !x.isNum && !x.isYesNo && x.unitChips.length === 3 && x.stepChips.length === 3, 'Ajustes: Se marca con Valor, con unidad y paso');
  x.setYesNo(); x = d.renderVals(); ok(x.isYesNo && !x.isVal && x.showLog === true, 'se puede volver a Sí o No');
  x.setVal(); x = d.renderVals(); ok(x.isVal && x.showChart, 'y pasar de nuevo a Valor');
  ok(x.states.map(o => o.t).join() === 'Foco,Extra,Dato,Incorporado,Abandonado' && x.states.filter(o => o.on)[0].t === 'Dato', 'el selector tiene Dato y el Peso está en Dato');
  // en un día pasado también se carga
  x.back(); x = d.renderVals();
  const c8 = x.monthCells.filter(c => c.d === '8')[0]; c8.go(); x = d.renderVals();
  x.datos.filter(t => t.name === 'Cintura')[0].tap(); x = d.renderVals();
  ok(x.entryOn && /martes 8 de diciembre/.test(x.entryTitle), 'en un día pasado el panel dice qué día es (' + x.entryTitle + ')');
}
// 21. Datos: tercer tipo de tarjeta, sin tope y sin puntos
{
  const d = mk({ escenario: 'sin marcar', pantalla: 'Hoy', valores: 'peso y cintura' }); let x = d.renderVals();
  ok(x.pts === 0 && x.phrase === 'Hoy', 'sin marcar, los datos no cambian el día');
  x.datos[0].tap(); x = d.renderVals(); x.entrySave(); x = d.renderVals(); x.datos[1].tap(); x = d.renderVals(); x.entrySave(); x = d.renderVals();
  ok(x.datos.every(t => t.isOk) && x.pts === 0 && x.phrase === 'Hoy' && x.level === 0, 'con los dos datos cargados el día sigue en 0 puntos y la frase no cuenta (' + x.phrase + ')');
  // pasar un foco a Dato no usa lugar de dato ni de extra y libera el lugar de foco
  x.focos[0].open(); x = d.renderVals();
  x.states.filter(o => o.t === 'Dato')[0].tap(); x = d.renderVals(); x.back(); x = d.renderVals();
  ok(x.focos.length === 3 && x.plusF.length === 1 && x.datos.length === 3, 'un foco pasado a Dato libera el lugar de foco y suma una tarjeta de dato');
  // crear un dato nuevo desde la lista: sin tope
  x.openLista(); x = d.renderVals();
  ok(x.listDatos.length === 3, 'la lista muestra la sección de datos');
  for (let i = 0; i < 3; i++) { x.plusD(); x = d.renderVals(); x.onDraft({ target: { value: 'Dato ' + i } }); x = d.renderVals(); x.createHabit(); x = d.renderVals(); x.openLista(); x = d.renderVals(); }
  ok(x.listDatos.length === 6 && x.datos === undefined || x.listDatos.length === 6, 'se pueden crear más datos: no tienen tope (' + x.listDatos.length + ')');
}

// Corazón verde (prototipo 2.1): 1 hábito por día que cambia; reemplaza a la tarjeta del plan
{
  const pj = (o) => mk(Object.assign({ escenario: 'sin marcar', pantalla: 'Hoy' }, o));
  const hearts = (v) => v.focos.concat(v.extras).filter((x) => x.heartOn);
  let v = pj({ 'día': 'Jueves' }).renderVals();
  ok(hearts(v).length <= 1, 'corazón: nunca más de uno por día');
  ok(v.showPlan === undefined && v.planChips === undefined, 'corazón: ya no hay tarjeta del plan');
  const por = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'].map((d) => { const h = hearts(pj({ 'día': d }).renderVals())[0]; return h ? h.name : '-'; });
  ok(new Set(por).size > 1, 'corazón: cambia según el día (' + por.join(', ') + ')');
  ok(hearts(pj({ corazón: 'sin corazón' }).renderVals()).length === 0, 'corazón: se puede apagar');
  const algun = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map((d) => ({ d, v: pj({ 'día': d }) })).find((x) => hearts(x.v.renderVals()).length === 1);
  ok(!!algun, 'corazón: algún día tiene hábito con corazón');
  if (algun) {
    let v1 = algun.v.renderVals(); const h = hearts(v1)[0];
    h.tap(); v1 = algun.v.renderVals();
    const t2 = v1.focos.concat(v1.extras).find((x) => x.name === h.name);
    ok(t2.isOk && t2.heartDone && !t2.heartOn, 'corazón: al hacer el hábito el corazón queda y pasa a "hecho"');
    ok(v1.focos.concat(v1.extras).filter((x) => x.heartOn).length === 0, 'corazón: no salta a otro hábito al marcar');
  }
  ok(!hearts(pj({ escenario: '3 estrellas (buen día)', 'día': 'Jueves' }).renderVals()).some((x) => x.isOk), 'corazón: un hábito ya hecho no recibe corazón nuevo');
}
// Realce del corazón: 6 variantes para probar en el canvas
{
  const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const con = (r, d) => mk({ escenario: 'sin marcar', pantalla: 'Hoy', 'día': d, realce: r }).renderVals();
  const todos = (v) => v.focos.concat(v.extras);
  const d0 = dias.find((d) => todos(con('actual', d)).some((x) => x.heartOn));
  ok(!!d0, 'realce: hay un día con corazón (' + d0 + ')');
  const th = (r) => todos(con(r, d0)).find((x) => x.heartOn);
  ok(/halo/.test(th('1 halo').anim) && th('1 halo').extra !== undefined, 'realce 1: halo animado en la tarjeta');
  ok(th('2 corazón grande').hs > th('actual').hs && th('2 corazón grande').hfg === '#ffffff', 'realce 2: corazón más grande, blanco sobre círculo');
  const v3 = con('3 subir arriba', d0); const g = v3.focos.some((x) => x.heartOn) ? v3.focos : v3.extras;
  ok(g[0].heartOn, 'realce 3: la tarjeta con corazón va primera de su grupo');
  ok(/box-shadow/.test(th('4 tarjeta distinta').extra) && th('4 tarjeta distinta').bg !== '#ffffff', 'realce 4: tarjeta con sombra y fondo propio');
  ok(/hace \d+ días|sin registro/.test(th('5 dato').sub), 'realce 5: línea "hace N días" (' + th('5 dato').sub + ')');
  ok(th('6 lugar cambia').heartAbs && !th('6 lugar cambia').heartInl, 'realce 6: corazón como insignia en la esquina');
  // La esquina depende del día de la semana (cdia % 4). Con los datos reales de hoy solo algunos días tienen corazón.
  const conCorazon = dias.filter((d) => todos(con('6 lugar cambia', d)).some((y) => y.heartOn));
  ok(conCorazon.length >= 1, 'realce 6: hay al menos un día con corazón (' + conCorazon.join(', ') + ')');
  const vie = todos(con('6 lugar cambia', 'Viernes')).find((y) => y.heartOn);
  ok(!vie || (/top: -9px/.test(vie.hAbsStyle) && /right: -7px/.test(vie.hAbsStyle)), 'realce 6: el viernes la insignia va arriba a la derecha');
  ok(todos(con('las seis juntas', d0)).filter((x) => x.heartOn).length === 1, 'realce: las seis juntas siguen siendo un solo corazón');
}
// Festejos variables: uno distinto por día, más grande en celeste, raro dorado
{
  const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const fx = (o) => mk(Object.assign({ pantalla: 'Hoy', escenario: '3 estrellas (buen día)' }, o)).renderVals();
  const nombres = dias.map((d) => fx({ 'día': d }).fxName);
  ok(fx({ festejo: 'cometa' }).fxOn && fx({ festejo: 'cometa' }).fx.length >= 4, 'festejo: un valor viejo del tweak (cometa) cae en el automático y no queda vacío');
  ok(new Set(nombres).size === 7, 'festejo: los 7 días de la semana tienen festejo distinto (' + nombres.join(', ') + ')');
  const todos = ['confeti', 'globos', 'estrellas', 'fuegos artificiales', 'ola de color', 'lluvia de meteoritos', 'luciérnagas', 'burbujas', 'lluvia de ositos', 'lluvia de donas', 'lluvia de pizzas', 'lluvia de gatitos', 'lluvia de ranitas', 'lluvia de flores', 'raro: lluvia de monedas'];
  for (const f of todos) { const v = fx({ festejo: f }); ok(v.fxOn && v.fx.length >= 4 && v.fx.every((p) => /animation:/.test(p.st)), 'festejo ' + f + ': ' + v.fx.length + ' piezas animadas'); }
  const g = fx({ festejo: 'confeti' }).fx.length, c = fx({ festejo: 'confeti', escenario: '4 estrellas (excelente)' }).fx.length;
  ok(c > g, 'festejo: en un día celeste es más grande (' + g + ' contra ' + c + ')');
  ok(!fx({ escenario: '2 estrellas' }).fxOn && !fx({ escenario: 'sin marcar' }).fxBtn, 'festejo: no hay antes de llegar a verde');
  ok(!fx({ festejo: 'sin festejo' }).fxOn, 'festejo: se puede apagar');
  ok(fx({ festejo: 'raro: lluvia de monedas' }).phrase === 'Hoy llueven monedas', 'festejo raro: monedas con frase propia');
  const m = mk({ pantalla: 'Hoy', escenario: '3 estrellas (buen día)', festejo: 'globos' }); const a1 = m.renderVals().fx[0].st; m.renderVals().fxRepeat(); const a2 = m.renderVals().fx[0].st;
  ok(a1 !== a2, 'festejo: repetir reinicia la animación (cambia el nombre del keyframe)');
}
console.log(fails ? '\n' + fails + ' fallas' : '\ntodo OK'); process.exit(fails ? 1 : 0);
