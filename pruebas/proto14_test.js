// Prueba de la lógica del prototipo v1.4 (dato del día, hitos, detalle, cómo sostener).
// Uso: node pruebas/proto14_test.js
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../docs/prototipos/v1.4-dato-e-hitos/Mosaico.dc.html'), 'utf8');
const js = html.match(/<script[^>]*>([\s\S]*?)<\/script>/g).map(s => s.replace(/<\/?script[^>]*>/g, '')).filter(s => s.includes('class Component')).join('\n');
global.setTimeout = (f) => { global._t = f; return 1; }; global.clearTimeout = () => {};
const Component = new Function('DCLogic', js + '\nreturn Component;')(class { constructor(p) { this.props = p; } setState(s) { Object.assign(this.state, s); } });
let fails = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const c = new Component({ diaTipico: '7', malasana: 'a un día del hito' });
let v = c.renderVals();
ok(v.isHoy && !v.isDetail && v.cards.length === 0, 'arranca en Hoy sin tarjetas');
ok(v.countBg === '#e3e1da' && v.countTxt === '0 de 12', 'contador gris al arrancar');
const iSq = v.tiles.findIndex(t => t.name.startsWith('Sentadilla'));
// marcar "no": tap 2 veces (vacío → hecho → no)
v.tiles[iSq].tap(); c.renderVals().tiles[iSq].tap(); v = c.renderVals();
ok(v.tiles[iSq].isNo, 'sentadilla en "no"');
const cn = v.cards.find(x => x.kicker === 'Un día que no');
ok(!!cn && /verde siguen ahí/.test(cn.mine) && /Fuente/.test(cn.src), 'tarjeta "Un día que no": ' + (cn && cn.fact.slice(0, 60)));
// mantener apretado abre el detalle
c.renderVals().tiles[iSq].down(); global._t(); v = c.renderVals();
ok(v.isDetail && /Hoy: no/.test(v.d.sub), 'detalle abierto: ' + v.d.sub);
ok(v.d.tipKicker === 'Un día que no' && v.d.tip.length > 20, 'detalle con dato para el día que no');
ok(/Keller/.test(v.d.anclaSrc), 'dato del ancla con fuente');
// métricas del detalle
ok(v.d.overview.length === 4 && /%$/.test(v.d.overview[0].v) && v.d.hasData, 'resumen: ' + v.d.overview.map(o => o.k + ' ' + o.v).join(', '));
ok(v.d.cal.length === 18 && v.d.cal.every(w => w.days.length === 7), 'calendario 18 semanas');
ok(v.d.scoreDots.length === 12 && v.d.hist.length === 12 && v.d.months.length === 12, 'puntaje y días por mes: 12 meses');
ok(v.d.freq.length === 7 && /lo hacés/.test(v.d.freqTxt), 'por día de la semana: ' + v.d.freqTxt);
ok(v.d.streaks.length > 0, 'tramos: ' + v.d.streaks.map(s => s.n).join(', '));
ok(v.d.isEx && v.d.prog[0].v === '21 en el día' && v.d.prog[1].v === '22 en el día', 'progresión: ' + v.d.prog.map(p => p.k + ' ' + p.v).join(' · '));
// el click que sigue al long-press no cambia el estado
c.renderVals().tiles[iSq].tap(); ok(c.renderVals().tiles[iSq].isNo, 'click tras long-press ignorado');
// botones de estado del detalle
c.renderVals().d.opts[0].pick(); v = c.renderVals(); ok(v.tiles[iSq].isOk && /Hoy: hecho/.test(v.d.sub), 'Hecho desde el detalle');
ok(v.d.tipKicker === 'Para sostenerlo', 'en verde muestra "Para sostenerlo"');
c.renderVals().d.opts[2].pick(); ok(c.renderVals().tiles[iSq].isSkip, 'Salteado desde el detalle');
c.renderVals().d.opts[2].pick(); ok(c.renderVals().tiles[iSq].bg === '#ffffff', 'tocar el activo lo vacía');
c.renderVals().d.opts[1].pick(); ok(c.renderVals().tiles[iSq].isNo, 'No desde el detalle');
{ const tot0 = +c.renderVals().d.overview[3].v; c.renderVals().d.opts[0].pick(); const t1 = +c.renderVals().d.overview[3].v; c.renderVals().d.opts[1].pick(); ok(t1 === tot0 + 1 && +c.renderVals().d.overview[3].v === tot0, 'el verde de hoy suma al total y al sacarlo vuelve'); }

// ancla
const an = c.renderVals().d.anchors; an[0].pick(); v = c.renderVals();
ok(v.d.sub.includes(an[0].label.toLowerCase()), 'ancla elegida: ' + v.d.sub);
v.d.anchors[v.d.anchors.length - 1].pick(); ok(!/lo hacés/.test(c.renderVals().d.sub), '"ninguno" la borra');
// volver
c.renderVals().back(); v = c.renderVals(); ok(v.isHoy && !v.isDetail, 'volver a Hoy');
// todo verde → dato del día, segundo dato, sin tarjeta de "no"
v.tiles.forEach((t, i) => { let g = 0; while (!c.renderVals().tiles[i].isOk && g++ < 4) c.renderVals().tiles[i].tap(); });
v = c.renderVals();
ok(v.countBg === '#1d1d1b' && v.countTxt === '✓ 12 de 12' && v.cards.find(x => /segundo dato/.test(x.kicker)).bg === '#1d1d1b', 'contador negro con todo verde, como la tarjeta del segundo dato');
ok(v.cards.some(x => x.kicker === 'Dato del día') && v.cards.some(x => /segundo dato/.test(x.kicker)) && !v.cards.some(x => x.kicker === 'Un día que no'), 'todo verde: ' + v.cards.map(x => x.kicker).join(' | '));
ok(v.cards.some(x => /^Hito · Malasana/.test(x.kicker)), 'hito de malasana');
{ const c2 = new Component({ diaTipico: '7', malasana: 'real' }); for (let i = 0; i < 7; i++) c2.renderVals().tiles[i].tap(); const a = c2.renderVals().countBg; c2.renderVals().tiles[7].tap(); const b = c2.renderVals(); ok(a === '#e3e1da' && b.countBg === '#2f9e6b' && b.cards.find(x => x.kicker === 'Dato del día').bg === '#2f9e6b', 'contador: gris con 7, verde con 8 (meta)'); }
console.log(fails ? fails + ' fallas' : 'todo OK'); process.exit(fails ? 1 : 0);
