// Prueba de la lógica del prototipo 2.0 (docs/prototipos/v2.0-estrellas). Uso: node pruebas/proto20_test.js
const fs = require('fs');
const src = fs.readFileSync(__dirname + '/../docs/prototipos/v2.0-estrellas/Estrellas.dc.html', 'utf8');
const code = src.match(/data-dc-script[^>]*>([\s\S]*?)<\/script>/)[1];
class DCLogic { constructor(p) { this.props = p || {}; this.state = {}; } setState(s) { this.state = Object.assign({}, this.state, s); } }
const Comp = new Function('DCLogic', code + '; return Component;')(DCLogic);
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('FALLA', m); } else console.log('OK  ', m); };
const mk = (props) => { const c = new Comp(); c.props = props; return c; };
// 1. Estrellas por puntaje (definicion-de-hecho.md §2): 0-1 -> 0, 2 -> 1, 3-4 -> 2, 5-6 -> 3, 7 -> 4
const esperado = [0, 0, 1, 2, 2, 3, 3, 4];
const escen = { 'sin marcar': 0, '2 estrellas': 4, '3 estrellas (buen día)': 5, '4 estrellas (excelente)': 7 };
for (const k in escen) {
  const v = mk({ escenario: k, pantalla: 'Hoy' }).renderVals();
  ok(v.pts === escen[k], k + ': puntos ' + v.pts);
  ok(v.stars.filter(s => s.fill !== 'none').length === esperado[escen[k]], k + ': estrellas ' + esperado[escen[k]]);
}
// 2. Topes: 4 focos y 5 extras hechos siguen dando 7
let c = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); let v = c.renderVals();
['focos', 'extras'].forEach(g => v[g].forEach(t => { c.state = Object.assign({}, c.state); }));
const all = mk({ escenario: 'sin marcar', pantalla: 'Hoy' });
all.state = { key: 'sin marcar|Hoy', done: ['sentadillas', 'bici', 'pasos', 'malasana', 'lectura', 'sinpan', 'yoga', 'ruido', 'despacio'], screen: 'Hoy', month: false, kept: false, ask: { med: 'ask', chi: 'ask' }, answers: 0, arch: [] };
v = all.renderVals();
ok(v.pts === 7, 'tope: todo hecho da 7 puntos (' + v.pts + ')');
ok(v.focosNote === '4 hechos, cuentan 2' && v.extrasNote === '5 hechos, cuentan 3', 'notas de tope');
// 3. Un foco solo da 2 puntos; solo 3 extras da 3
const un = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); un.state = { key: 'sin marcar|Hoy', done: ['bici'], screen: 'Hoy', month: false, kept: false, ask: {}, answers: 0, arch: [] };
ok(un.renderVals().pts === 2, '1 foco = 2 puntos');
const tres = mk({ escenario: 'sin marcar', pantalla: 'Hoy' }); tres.state = { key: 'sin marcar|Hoy', done: ['lectura', 'sinpan', 'ruido'], screen: 'Hoy', month: false, kept: false, ask: {}, answers: 0, arch: [] };
ok(tres.renderVals().pts === 3, '3 extras = 3 puntos');
// 4. Tocar una casilla suma y vuelve a tocar resta
const t = mk({ escenario: '2 estrellas', pantalla: 'Hoy' }); let a = t.renderVals(); const antes = a.pts;
a.focos[0].tap(); a = t.renderVals(); ok(a.pts === antes + 2, 'tocar un foco suma 2');
a.focos[0].tap(); a = t.renderVals(); ok(a.pts === antes, 'tocar de nuevo resta 2');
// 5. Mes: 35 celdas, 30 con datos
const m = mk({ escenario: '3 estrellas (buen día)', pantalla: 'Mes' }).renderVals();
ok(m.cal.length === 35 && m.cal.filter(x => x.s !== '').length === 30, 'calendario: 35 celdas, 30 con datos');
// 6. Hábitos: preguntas "¿lo soltás?" y cuenta de respuestas
const h = mk({ escenario: '3 estrellas (buen día)', pantalla: 'Hábitos' }); let hv = h.renderVals();
ok(hv.asks.length === 2 && hv.answers === '', '2 preguntas y sin respuestas todavía');
hv.asks[0].no(); hv = h.renderVals(); ok(hv.asks.length === 1 && hv.answers === 'Respondiste 1 vez a "¿lo soltás?".', '"Todavía no" cuenta una respuesta');
hv.asks[0].yes(); hv = h.renderVals(); ok(hv.asks[0].choosing === true && hv.answers.startsWith('Respondiste 2 veces'), '"Sí" abre Incorporado o Abandonado y cuenta');
hv.asks[0].aband(); hv = h.renderVals(); ok(hv.archived.some(x => x.name === 'Tai Chi' && x.why === 'abandonado'), 'queda archivado con el motivo');
console.log(fails ? '\n' + fails + ' fallas' : '\ntodo OK'); process.exit(fails ? 1 : 0);
