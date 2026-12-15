class DCLogic{constructor(p){this.props=p}setState(s){Object.assign(this.state,s)}}

var DAYS = {"sentadilla":"628,631,632,633,634,635,636,638,639,641,646,652,664,665,666,668,669,670,671,672,673,674,675,676,677,678,679,681,682,684,685,686,687,688,689,691,692,693,694,695,697,699,700,701,702,708,710","malasana":"366,367,371,373,376,378,379,380,421,432,433,454,455,456,460,461,462,464,468,469,471,475,476,477,492,497,518,519,520,521,523,525,551,580,582,620,646,668,669,670,671,672,673,674,675,676,678,679,681,682,686,687,688,689,691,692,693,694,695,699,700,701,702,709","lectura":"0,1,5,6,9,10,11,17,22,24,28,31,37,38,39,64,65,66,67,68,70,71,72,73,75,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,122,123,124,125,126,127,128,136,138,139,140,141,142,143,144,145,146,147,148,149,151,152,153,155,156,157,158,159,160,161,162,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,184,187,189,190,191,192,193,194,195,196,197,198,199,200,201,209,210,211,212,213,214,215,219,220,221,224,225,226,236,237,238,239,240,243,244,245,246,247,248,249,252,254,255,258,259,260,261,262,263,267,270,271,273,274,275,277,278,279,280,281,282,284,286,288,289,290,292,293,294,295,296,297,298,299,301,302,303,304,305,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,324,325,326,327,328,329,330,332,333,334,335,336,337,338,339,340,341,342,343,344,346,347,349,351,352,353,356,357,359,360,361,362,363,364,365,366,368,369,370,371,372,373,374,376,377,378,380,381,382,383,385,386,387,389,394,395,396,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,418,419,420,421,422,423,424,425,427,428,429,430,431,432,433,434,436,437,445,447,448,453,455,456,458,460,467,468,469,470,471,473,474,476,477,478,479,480,481,482,483,484,485,487,488,489,490,491,492,493,494,497,498,499,500,501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,538,539,540,541,543,544,549,550,552,553,556,557,558,579,580,581,582,585,588,595,596,598,599,600,601,602,607,610,611,614,615,616,617,619,621,622,623,624,625,627,628,629,630,631,632,635,636,638,639,649,657,658,659,660,661,663,664,665,670,671,672,673,674,675,679,680,681,684,685,687,688,698,699,703,704,705,706,707,708,709,710,711,712","pasos":"190,191,198,199,201,202,208,209,210,211,213,214,215,216,217,219,222,223,224,225,226,231,232,233,236,237,238,239,240,243,244,245,246,247,250,251,252,253,254,258,259,260,261,263,264,265,267,268,269,271,273,274,275,279,280,289,292,293,294,295,296,299,301,302,303,305,307,308,309,311,312,313,314,316,317,321,323,325,326,327,328,329,330,333,334,335,337,338,339,340,341,342,344,345,348,349,350,352,353,355,356,359,360,361,362,363,364,365,366,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,397,400,418,419,420,421,422,423,424,426,427,429,430,433,434,438,439,440,441,442,443,445,446,447,448,449,450,451,454,456,462,463,464,465,467,468,469,473,475,476,477,478,481,482,483,484,485,486,487,488,489,490,491,495,498,499,501,502,505,506,507,511,512,513,514,516,517,518,519,520,521,523,526,527,528,529,530,531,532,534,535,536,540,542,543,544,545,546,547,548,549,550,551,553,556,557,558,559,560,561,562,564,565,566,567,568,569,570,571,573,575,576,578,581,584,585,586,587,588,589,590,592,593,594,595,596,597,598,599,600,601,602,603,604,606,607,608,609,610,611,612,613,614,615,616,617,618,619,621,622,623,624,625,627,628,629,630,631,632,633,635,636,637,638,639,642,643,645,648,649,650,651,653,654,656,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,674,676,679,680,681,684,685,688,690,692,693,694,695,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712","sinpan":"278,279,280,281,282,283,284,285,286,287,288,289,290,292,294,295,296,297,298,300,301,302,305,306,307,308,309,310,313,314,315,316,317,320,321,322,323,324,325,327,328,329,330,332,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,355,358,359,360,361,362,363,364,366,369,370,371,372,373,374,375,376,377,378,379,380,381,384,385,386,387,394,397,398,400,401,402,403,404,405,406,411,417,418,419,420,421,422,424,425,426,427,428,429,430,431,432,433,434,435,436,439,440,445,446,447,448,449,450,451,452,453,454,456,457,460,461,462,463,464,465,466,468,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,487,488,489,490,491,492,493,496,497,498,499,500,501,503,504,505,506,507,508,509,510,511,512,513,514,519,520,521,522,523,524,525,526,527,528,530,531,532,533,534,535,536,539,540,541,542,551,552,553,554,555,556,557,558,559,561,562,563,565,566,567,568,569,570,572,573,574,575,577,578,579,580,581,582,583,585,586,587,588,589,590,592,593,594,595,596,597,598,599,601,603,604,606,607,608,611,613,614,616,617,618,619,620,621,622,623,624,625,626,627,628,630,631,632,633,634,635,636,637,638,639,641,643,644,645,646,650,651,652,653,656,657,658,659,661,663,664,665,667,668,669,670,671,672,673,674,675,676,678,679,680,681,682,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,701,703,705,706,707,708"};
var BASE = Date.UTC(2025, 0, 1), TODAY = 713; // martes 15/12/2026
var MON = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
var WD = ['lun','mar','mié','jue','vie','sáb','dom'];
var WDL = ['lunes','martes','miércoles','jueves','viernes','sábados','domingos'];
var ITEMS = [
  { id: 'sentadilla', name: 'Sentadilla a la silla', group: 'Glúteos y cuádriceps', kind: 'ex', unit: 'reps', target: 21, step: 7, start: 7, data: 'sentadilla', ctx: ['compu','cocina','casa'],
    how: 'De pie frente a una silla, pies al ancho de la cadera. Bajá lento hasta rozarla y volvé a subir sin sentarte.',
    breath: 'Inhalá bajando, exhalá subiendo. Nunca trabes el aire.', tech: ['Bajada lenta (3 s), sin rebote', 'Talones apoyados', 'Rodillas en la dirección de los pies'] },
  { id: 'menton', name: 'Retracción de mentón', group: 'Cuello y postura de la cabeza', kind: 'ex', unit: 'reps', target: 10, step: 5, start: 0, data: null, ctx: ['llamada','compu','afuera'],
    how: 'Sentado o de pie, mirá al frente y llevá la cabeza hacia atrás, como haciendo papada. Sostené 2 s y soltá.',
    breath: 'Respiración normal todo el tiempo.', tech: ['Mirada al frente', 'Mentón hacia atrás, no hacia abajo', 'Pausa 2 s'] },
  { id: 'malasana', name: 'Malasana con apoyo', group: 'Cadera y tobillos (movilidad)', kind: 'ex', unit: 'seg', target: 60, step: 30, start: 30, data: 'malasana', ctx: ['casa','cocina'],
    how: 'Agarrado al marco de una puerta, bajá a una sentadilla profunda con los pies algo abiertos. Quedate cómodo, sin forzar.',
    breath: 'Respiración tranquila. Si te cuesta respirar, subí.', tech: ['Talones lo más apoyados posible', 'Espalda larga, sin colapsar', 'Subí agarrado del marco'] },
  { id: 'lectura', name: 'Lectura diaria', group: 'Hábito', kind: 'hab', target: 1, step: 1, start: 1, data: 'lectura', ctx: ['casa'] },
  { id: 'pasos', name: 'Pasos diarios', group: 'Hábito · caminar', kind: 'hab', target: 1, step: 1, start: 0, data: 'pasos', ctx: ['afuera'] },
  { id: 'sinpan', name: 'Sin pan', group: 'Hábito de evitar', kind: 'evitar', target: 1, step: 1, start: 0, data: 'sinpan', ctx: ['cocina'] }
];
var CTX = [['compu','En la compu'],['llamada','Salí de una llamada'],['cocina','Cocina'],['casa','En casa'],['afuera','Afuera']];
var MSGS = [
  'Última vez: el sábado. La vez anterior tardaste 9 días en volver; esta vez, 3.',
  'Volviste un martes. Los martes te movés el 47% de las veces.',
  'En noviembre volviste 4 veces después de un corte. La más rápida, al día siguiente.',
  'Tus sentadillas de este año, sumadas: 47 días. El primero fue un lunes de septiembre.'
];

function sets() { var o = {}; for (var k in DAYS) o[k] = new Set(DAYS[k].split(',').map(Number)); return o; }
var S = sets();
function dateOf(i) { return new Date(BASE + i * 86400000); }
function wdOf(i) { return (dateOf(i).getUTCDay() + 6) % 7; }
function fmt(i) { var d = dateOf(i); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + String(d.getUTCFullYear()).slice(2); }
function mix(a, b, t) {
  var p = function (h) { return [1, 3, 5].map(function (j) { return parseInt(h.slice(j, j + 2), 16); }); };
  var x = p(a), y = p(b);
  return '#' + x.map(function (v, k) { return Math.round(v + (y[k] - v) * t).toString(16).padStart(2, '0'); }).join('');
}
function monthIdx(i) { var d = dateOf(i); return d.getUTCFullYear() * 12 + d.getUTCMonth(); }

function stats(set) {
  var m = Math.pow(0.5, 1 / 13), sc = 0, scoreAt = {};
  for (var i = 0; i <= TODAY; i++) { sc = sc * m + (set.has(i) ? 1 : 0) * (1 - m); scoreAt[i] = sc; }
  var cur = monthIdx(TODAY), months = [];
  for (var k = 11; k >= 0; k--) months.push(cur - k);
  var lastOf = function (mi) { var i = TODAY; while (i > 0 && monthIdx(i) > mi) i--; return i; };
  var scores = months.map(function (mi) { return scoreAt[lastOf(mi)] || 0; });
  var hist = months.map(function (mi) { var n = 0; set.forEach(function (i) { if (monthIdx(i) === mi) n++; }); return n; });
  var maxH = Math.max.apply(null, hist.concat([1]));
  var cal = [];
  var start = TODAY - wdOf(TODAY) - 17 * 7;
  for (var w = 0; w < 18; w++) { var days = []; for (var d = 0; d < 7; d++) { var i = start + w * 7 + d; days.push(i > TODAY ? 'transparent' : set.has(i) ? '#2f7d5b' : '#e9e7e0'); } cal.push({ days: days }); }
  var cnt = [0,0,0,0,0,0,0], tot = [0,0,0,0,0,0,0];
  var first = Math.min.apply(null, Array.from(set).concat([TODAY]));
  for (var j = first; j <= TODAY; j++) { tot[wdOf(j)]++; if (set.has(j)) cnt[wdOf(j)]++; }
  var grid = WD.map(function () { return months.map(function () { return 0; }); });
  set.forEach(function (i) { var c = months.indexOf(monthIdx(i)); if (c >= 0) grid[wdOf(i)][c]++; });
  var gmax = Math.max.apply(null, [].concat.apply([1], grid));
  var freq = WD.map(function (k, r) { return { k: k, dots: grid[r].map(function (v) { return v === 0 ? '3px' : Math.round(6 + 12 * v / gmax) + 'px'; }) }; });
  var rate = cnt.map(function (c, k) { return tot[k] ? c / tot[k] : 0; });
  var best = rate.indexOf(Math.max.apply(null, rate)), worst = rate.indexOf(Math.min.apply(null, rate));
  var runs = [], run = 0, rs = 0;
  for (var q = first; q <= TODAY + 1; q++) { if (set.has(q)) { if (!run) rs = q; run++; } else if (run) { runs.push({ n: run, s: rs }); run = 0; } }
  runs.sort(function (a, b) { return b.n - a.n; });
  var top = runs.slice(0, 4), tmax = top.length ? top[0].n : 1;
  var bestM = hist.indexOf(Math.max.apply(null, hist));
  var pct = function (x) { return Math.round(x * 100) + '%'; };
  var sgn = function (x) { var v = Math.round(x * 100); return (v > 0 ? '+' : '') + v + '%'; };
  return {
    score: scoreAt[TODAY],
    overview: [
      { k: 'puntaje', v: pct(scoreAt[TODAY]), color: '#2f7d5b' },
      { k: 'mes', v: sgn(scoreAt[TODAY] - (scoreAt[TODAY - 30] || 0)), color: '#1d1d1b' },
      { k: 'año', v: sgn(scoreAt[TODAY] - (scoreAt[TODAY - 365] || 0)), color: '#1d1d1b' },
      { k: 'total', v: String(set.size), color: '#1d1d1b' }
    ],
    scorePts: scores.map(function (v, k) { return Math.round(13.5 + k * 27.2) + ',' + Math.round(100 - v * 90); }).join(' '),
    scoreDots: scores.map(function (v, k) { return { x: Math.round(13.5 + k * 27.2), y: Math.round(100 - v * 90) }; }),
    hist: hist.map(function (n, k) { return { n: n ? String(n) : '', h: Math.round(90 * n / maxH) + 'px', m: MON[months[k] % 12].slice(0, 1).toUpperCase() }; }),
    cal: cal, freq: freq,
    freqTxt: set.size ? 'Los ' + WDL[best] + ' lo hacés el ' + pct(rate[best]) + ' de las veces; los ' + WDL[worst] + ', el ' + pct(rate[worst]) + '.' : '',
    streaks: top.map(function (r) { return { from: fmt(r.s), n: r.n, w: Math.max(22, Math.round(100 * r.n / tmax)) + '%' }; }),
    fact: set.size
      ? 'Tu mejor mes del último año fue ' + MON[months[bestM] % 12] + ', con ' + hist[bestM] + ' días. Los ' + WDL[best] + ' te sale más (' + pct(rate[best]) + ').'
      : 'Todavía no hay datos: el primer dato aparece después de una semana.'
  };
}
var STATS = {};
ITEMS.forEach(function (it) { STATS[it.id] = stats(it.data ? S[it.data] : new Set()); });
var MOVE = new Set(Array.from(S.sentadilla).concat(Array.from(S.malasana)));

class Component extends DCLogic {
  constructor(p) { super(p); this.state = { done: this.initial(), sel: null, ctx: null, msg: 0 }; }
  initial() { var o = {}; ITEMS.forEach(function (it) { o[it.id] = it.start; }); return o; }
  renderVals() {
    var self = this, st = this.state, P = this.props;
    var mode = P.colorMode ?? 'amarillo-celeste', hour = P.hour ?? 15, ind = P.indicator ?? 'anillo', ord = P.order ?? 'contexto', hdr = P.header ?? 'mini-mosaico';
    var dayK = Math.min(1, Math.max(0, (hour - 11) / 9));
    var list = ITEMS.map(function (it, idx) {
      var v = st.done[it.id], f = Math.min(1, v / it.target), done = f >= 1;
      var base = mix('#f5d76e', '#8ecdf0', f);
      if (mode !== 'amarillo-celeste' && !done) base = mix(base, '#ef7f6c', (1 - f) * dayK * 0.9);
      var strong = done ? '#2f9e6b' : mix(base, '#1d1d1b', 0.15);
      var bg = done ? '#cdebd9' : mix('#ffffff', base, 0.55);
      var count = it.kind === 'ex' ? v + (it.unit === 'seg' ? ' / ' + it.target + ' s' : ' / ' + it.target) : done ? (it.kind === 'evitar' ? 'cumplido' : 'hecho') : '';
      var addLabel = it.kind === 'ex' ? (done ? '+' : '+' + Math.min(it.step, it.target - v || it.step) + (it.unit === 'seg' ? ' s' : '')) : done ? 'Deshacer' : (it.kind === 'evitar' ? 'Cumplí' : 'Hecho');
      return {
        id: it.id, idx: idx, f: f, name: it.name, group: it.group, bg: bg, strong: strong, count: count,
        ring: ind === 'anillo', bar: ind === 'barra', pct: Math.round(f * 100) + '%', dash: (f * 100.5).toFixed(1) + ' 101',
        addLabel: addLabel, aria: 'Abrir ' + it.name, addAria: 'Registrar ' + it.name,
        ctxHit: st.ctx && it.ctx.indexOf(st.ctx) >= 0 ? it.ctx.indexOf(st.ctx) : 9,
        open: function () { self.setState({ sel: it.id }); },
        add: function () {
          var d = Object.assign({}, self.state.done), cur = d[it.id];
          if (it.kind === 'ex') d[it.id] = cur + it.step; else d[it.id] = cur >= 1 ? 0 : 1;
          self.setState({ done: d });
        }
      };
    });
    if (ord === 'contexto' && st.ctx) list.sort(function (a, b) { return a.ctxHit - b.ctxHit || a.idx - b.idx; });
    if (ord === 'cerca-de-completar') list.sort(function (a, b) { var ka = a.f >= 1 ? -1 : a.f, kb = b.f >= 1 ? -1 : b.f; return kb - ka || a.idx - b.idx; });

    var monday = TODAY - wdOf(TODAY);
    var anyToday = ['sentadilla','menton','malasana'].some(function (k) { return st.done[k] > 0; });
    var week = WD.map(function (k, i) {
      var day = monday + i, on = day === TODAY ? anyToday : MOVE.has(day);
      return { bg: day > TODAY ? '#ffffff' : on ? '#2f7d5b' : '#e3e1da', ring: day === TODAY ? '2px solid #1d1d1b' : 'none', on: on && day <= TODAY };
    });
    var pieces = week.filter(function (w) { return w.on; }).length;
    var mDays = 0; MOVE.forEach(function (i) { if (monthIdx(i) === monthIdx(TODAY) && i < TODAY) mDays++; }); if (anyToday) mDays++;
    var moveScore = Math.round(stats(MOVE).score * 100);

    var sel = st.sel && ITEMS.filter(function (x) { return x.id === st.sel; })[0];
    var d = {};
    if (sel) {
      var cardItem = list.filter(function (x) { return x.id === sel.id; })[0], s = STATS[sel.id];
      d = Object.assign({}, s, {
        name: sel.name, group: sel.group, bg: cardItem.bg, count: cardItem.count || 'pendiente',
        isEx: sel.kind === 'ex', how: sel.how || '', breath: sel.breath || '', tech: sel.tech || [], noStreaks: s.streaks.length === 0,
        prog: sel.kind === 'ex' ? [{ w: 'Semana 50', t: sel.target + ' (inicio)' }, { w: 'Semana 51', t: (sel.target + 1) + ' · 4 días con técnica limpia' }, { w: 'Semana 52', t: (sel.target + 1) + ' · se mantiene: 1 serie costó' }] : []
      });
    }
    var cm = new Date(BASE + TODAY * 86400000).getUTCMonth();
    return {
      isHoy: !sel, isDetail: !!sel, d: d,
      items: list,
      hdrMosaic: hdr === 'mini-mosaico', hdrScore: hdr === 'puntaje', hdrMonth: hdr === 'dias-del-mes',
      week: week, mosaicTxt: pieces + '/7 esta semana', mosaicAria: pieces + ' de 7 días con movimiento esta semana',
      scoreDash: (moveScore * 0.942).toFixed(1) + ' 95', moveScore: moveScore, monthDays: mDays,
      showMsg: P.returnMsg ?? true, msg: MSGS[st.msg % MSGS.length],
      nextMsg: function () { self.setState({ msg: self.state.msg + 1 }); },
      showCtx: ord === 'contexto',
      ctxs: CTX.map(function (c) {
        var on = st.ctx === c[0];
        return { label: c[1], bg: on ? '#1d1d1b' : '#ffffff', fg: on ? '#ffffff' : '#1d1d1b', border: on ? '#1d1d1b' : '#d9d6cc', pick: function () { self.setState({ ctx: on ? null : c[0] }); } };
      }),
      months: Array.from({ length: 12 }, function (_, k) { return MON[(cm + 1 + k) % 12].slice(0, 1).toUpperCase(); }),
      back: function () { self.setState({ sel: null }); },
      reset: function () { self.setState({ done: self.initial(), ctx: null }); },
      tabs: ['Hoy','Semana','Hábitos','Progreso','Lab','Ajustes'].map(function (k, i) { return { k: k, c: i === 0 ? '#2f7d5b' : '#5f5e5a', w: i === 0 ? '700' : '400' }; })
    };
  }
}

const c=new Component({});
let v=c.renderVals();
console.log(v.items.map(i=>i.name+' '+i.count+' '+i.bg+' '+i.addLabel).join('\n'));
console.log(v.mosaicTxt, v.moveScore, v.monthDays);
v.items[0].open(); v=c.renderVals();
console.log(v.d.name, JSON.stringify(v.d.overview), v.d.fact, v.d.freqTxt, JSON.stringify(v.d.streaks), v.d.hist.map(h=>h.m+h.n).join(' '));
c.setState({sel:'lectura'}); v=c.renderVals(); console.log(v.d.fact, JSON.stringify(v.d.overview), v.d.hist.map(h=>h.m+h.n).join(' '));
c.setState({sel:'menton'}); v=c.renderVals(); console.log(v.d.fact, v.d.noStreaks);
const b=new Component({colorMode:'se-pone-rojo-con-la-hora',hour:18,order:'cerca-de-completar',indicator:'barra'}); v=b.renderVals();
console.log(v.items.map(i=>i.name+' '+i.bg).join(' | '));
