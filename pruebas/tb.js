class DCLogic{constructor(p){this.props=p}setState(s){Object.assign(this.state,s)}}

var DAYS = {"sentadilla":"628,631,632,633,634,635,636,638,639,641,646,652,664,665,666,668,669,670,671,672,673,674,675,676,677,678,679,681,682,684,685,686,687,688,689,691,692,693,694,695,697,699,700,701,702,708,710","malasana":"366,367,371,373,376,378,379,380,421,432,433,454,455,456,460,461,462,464,468,469,471,475,476,477,492,497,518,519,520,521,523,525,551,580,582,620,646,668,669,670,671,672,673,674,675,676,678,679,681,682,686,687,688,689,691,692,693,694,695,699,700,701,702,709","lectura":"0,1,5,6,9,10,11,17,22,24,28,31,37,38,39,64,65,66,67,68,70,71,72,73,75,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,106,107,108,109,110,111,112,113,114,115,116,117,118,122,123,124,125,126,127,128,136,138,139,140,141,142,143,144,145,146,147,148,149,151,152,153,155,156,157,158,159,160,161,162,164,165,166,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,184,187,189,190,191,192,193,194,195,196,197,198,199,200,201,209,210,211,212,213,214,215,219,220,221,224,225,226,236,237,238,239,240,243,244,245,246,247,248,249,252,254,255,258,259,260,261,262,263,267,270,271,273,274,275,277,278,279,280,281,282,284,286,288,289,290,292,293,294,295,296,297,298,299,301,302,303,304,305,307,308,309,310,311,312,313,314,315,316,317,318,319,320,321,322,324,325,326,327,328,329,330,332,333,334,335,336,337,338,339,340,341,342,343,344,346,347,349,351,352,353,356,357,359,360,361,362,363,364,365,366,368,369,370,371,372,373,374,376,377,378,380,381,382,383,385,386,387,389,394,395,396,399,400,401,402,403,404,405,406,407,408,409,410,411,412,413,414,415,418,419,420,421,422,423,424,425,427,428,429,430,431,432,433,434,436,437,445,447,448,453,455,456,458,460,467,468,469,470,471,473,474,476,477,478,479,480,481,482,483,484,485,487,488,489,490,491,492,493,494,497,498,499,500,501,502,503,504,505,506,507,508,509,510,511,512,513,514,515,516,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,538,539,540,541,543,544,549,550,552,553,556,557,558,579,580,581,582,585,588,595,596,598,599,600,601,602,607,610,611,614,615,616,617,619,621,622,623,624,625,627,628,629,630,631,632,635,636,638,639,649,657,658,659,660,661,663,664,665,670,671,672,673,674,675,679,680,681,684,685,687,688,698,699,703,704,705,706,707,708,709,710,711,712","pasos":"190,191,198,199,201,202,208,209,210,211,213,214,215,216,217,219,222,223,224,225,226,231,232,233,236,237,238,239,240,243,244,245,246,247,250,251,252,253,254,258,259,260,261,263,264,265,267,268,269,271,273,274,275,279,280,289,292,293,294,295,296,299,301,302,303,305,307,308,309,311,312,313,314,316,317,321,323,325,326,327,328,329,330,333,334,335,337,338,339,340,341,342,344,345,348,349,350,352,353,355,356,359,360,361,362,363,364,365,366,368,369,370,371,372,373,374,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,397,400,418,419,420,421,422,423,424,426,427,429,430,433,434,438,439,440,441,442,443,445,446,447,448,449,450,451,454,456,462,463,464,465,467,468,469,473,475,476,477,478,481,482,483,484,485,486,487,488,489,490,491,495,498,499,501,502,505,506,507,511,512,513,514,516,517,518,519,520,521,523,526,527,528,529,530,531,532,534,535,536,540,542,543,544,545,546,547,548,549,550,551,553,556,557,558,559,560,561,562,564,565,566,567,568,569,570,571,573,575,576,578,581,584,585,586,587,588,589,590,592,593,594,595,596,597,598,599,600,601,602,603,604,606,607,608,609,610,611,612,613,614,615,616,617,618,619,621,622,623,624,625,627,628,629,630,631,632,633,635,636,637,638,639,642,643,645,648,649,650,651,653,654,656,658,659,660,661,662,663,664,665,666,667,668,669,670,671,672,674,676,679,680,681,684,685,688,690,692,693,694,695,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712","sinpan":"278,279,280,281,282,283,284,285,286,287,288,289,290,292,294,295,296,297,298,300,301,302,305,306,307,308,309,310,313,314,315,316,317,320,321,322,323,324,325,327,328,329,330,332,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,351,352,353,355,358,359,360,361,362,363,364,366,369,370,371,372,373,374,375,376,377,378,379,380,381,384,385,386,387,394,397,398,400,401,402,403,404,405,406,411,417,418,419,420,421,422,424,425,426,427,428,429,430,431,432,433,434,435,436,439,440,445,446,447,448,449,450,451,452,453,454,456,457,460,461,462,463,464,465,466,468,471,472,473,474,475,476,477,478,479,480,481,482,483,484,485,487,488,489,490,491,492,493,496,497,498,499,500,501,503,504,505,506,507,508,509,510,511,512,513,514,519,520,521,522,523,524,525,526,527,528,530,531,532,533,534,535,536,539,540,541,542,551,552,553,554,555,556,557,558,559,561,562,563,565,566,567,568,569,570,572,573,574,575,577,578,579,580,581,582,583,585,586,587,588,589,590,592,593,594,595,596,597,598,599,601,603,604,606,607,608,611,613,614,616,617,618,619,620,621,622,623,624,625,626,627,628,630,631,632,633,634,635,636,637,638,639,641,643,644,645,646,650,651,652,653,656,657,658,659,661,663,664,665,667,668,669,670,671,672,673,674,675,676,678,679,680,681,682,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,701,703,705,706,707,708"};
var TODAY = 713;
var ALL = [
  { id: 'sentadilla', name: 'Sentadillas', sub: '21 a la silla', data: 'sentadilla', st: 'ok', how: 'De pie frente a una silla. Bajá lento hasta rozarla y volvé a subir sin sentarte.', breath: 'Inhalá bajando, exhalá subiendo. Nunca trabes el aire.' },
  { id: 'malasana', name: 'Malasana', sub: '60 s con apoyo', data: 'malasana', st: '', how: 'Agarrado al marco de una puerta, bajá a sentadilla profunda con los pies algo abiertos. Quedate cómodo, sin forzar.', breath: 'Respiración tranquila. Si te cuesta respirar, subí.' },
  { id: 'menton', name: 'Mentón', sub: '10 retracciones', data: null, st: '', how: 'Mirando al frente, llevá la cabeza hacia atrás como haciendo papada. Sostené 2 s y soltá.', breath: 'Respiración normal todo el tiempo.' },
  { id: 'lectura', name: 'Lectura', sub: 'diaria', data: 'lectura', st: 'ok' },
  { id: 'pasos', name: 'Pasos', sub: 'diarios', data: 'pasos', st: '' },
  { id: 'sinpan', name: 'Sin pan', sub: 'evitar', data: 'sinpan', st: '' },
  { id: 'bici', name: 'Bici fija', sub: '', data: null, st: '' },
  { id: 'yoga', name: 'Yoga flow', sub: '', data: null, st: 'skip' },
  { id: 'ruido', name: 'Ruido blanco', sub: 'para dormir', data: null, st: '' },
  { id: 'medita', name: 'Meditación', sub: '', data: null, st: '' },
  { id: 'despacio', name: 'Comer despacio', sub: '', data: null, st: '' },
  { id: 'taichi', name: 'Tai chi', sub: '', data: null, st: '' },
  { id: 'escapulas', name: 'Escápulas', sub: '12 retracciones', data: null, st: '', how: 'Brazos al costado, juntá las escápulas atrás y abajo, y soltá.', breath: 'Exhalá al juntar.' },
  { id: 'flexion', name: 'Flexión en pared', sub: '10', data: null, st: '', how: 'Manos en la pared a la altura del pecho. Cuerpo en línea, bajá lento y empujá.', breath: 'Inhalá bajando, exhalá empujando.' },
  { id: 'remo', name: 'Remo en la puerta', sub: '10', data: null, st: '', how: 'Agarrá el marco con las dos manos, inclinate apenas hacia atrás y tirá el cuerpo hacia la puerta.', breath: 'Exhalá tirando, inhalá volviendo.' }
];
var S = {}; for (var k in DAYS) S[k] = new Set(DAYS[k].split(',').map(Number));
var NEXT = { '': 'ok', ok: 'no', no: 'skip', skip: '' };
var LOOK = {
  '': { bg: '#ffffff', fg: '#1d1d1b', border: '1px solid #d9d6cc', mini: '#e3e1da', word: 'vacío' },
  ok: { bg: '#2f9e6b', fg: '#ffffff', border: '1px solid #2f9e6b', mini: '#2f9e6b', word: 'hecho' },
  no: { bg: '#ece9e1', fg: '#8a3b2c', border: '1px solid #ece9e1', mini: '#c9c5bb', word: 'no' },
  skip: { bg: '#f6f5f1', fg: '#6b6a66', border: '1px dashed #b9b5aa', mini: '#f6f5f1', word: 'salteado' }
};
var WDL = ['lunes','martes','miércoles','jueves','viernes','sábados','domingos'];
function wdOf(i) { return (new Date(Date.UTC(2025, 0, 1) + i * 864e5).getUTCDay() + 6) % 7; }
function info(it) {
  var set = it.data ? S[it.data] : new Set();
  var m = Math.pow(0.5, 1 / 13), sc = 0;
  for (var i = 0; i <= TODAY; i++) sc = sc * m + (set.has(i) ? 1 : 0) * (1 - m);
  var last30 = 0; for (var j = TODAY - 29; j <= TODAY; j++) if (set.has(j)) last30++;
  var cnt = [0,0,0,0,0,0,0], tot = [0,0,0,0,0,0,0], first = set.size ? Math.min.apply(null, Array.from(set)) : TODAY;
  for (var q = first; q <= TODAY; q++) { tot[wdOf(q)]++; if (set.has(q)) cnt[wdOf(q)]++; }
  var rate = cnt.map(function (c, k) { return tot[k] ? c / tot[k] : 0; }), best = rate.indexOf(Math.max.apply(null, rate));
  var cal = [], start = TODAY - wdOf(TODAY) - 17 * 7;
  for (var w = 0; w < 18; w++) { var days = []; for (var d = 0; d < 7; d++) { var x = start + w * 7 + d; days.push(x > TODAY ? 'transparent' : set.has(x) ? '#2f9e6b' : '#e9e7e0'); } cal.push({ days: days }); }
  return {
    overview: [{ k: 'puntaje', v: Math.round(sc * 100) + '%' }, { k: 'últimos 30 días', v: String(last30) }, { k: 'total', v: String(set.size) }],
    cal: cal,
    fact: set.size ? 'Los ' + WDL[best] + ' es cuando más lo hacés: ' + Math.round(rate[best] * 100) + '% de las veces.' : 'Todavía no hay historial: el primer dato aparece después de una semana.'
  };
}
class Component extends DCLogic {
  constructor(p) { super(p); var o = {}; ALL.forEach(function (it) { o[it.id] = it.st; }); this.state = { st: o, sel: null }; this.timer = null; this.long = false; }
  renderVals() {
    var self = this, st = this.state.st, n = Number(this.props.count ?? '12');
    var items = ALL.slice(0, n);
    var setSt = function (id, v) { var o = Object.assign({}, self.state.st); o[id] = v; self.setState({ st: o }); };
    var tiles = items.map(function (it) {
      var s = st[it.id], L = LOOK[s];
      return { name: it.name, sub: it.sub, bg: L.bg, fg: L.fg, border: L.border, subOp: s === 'ok' ? '1' : '0.8', isOk: s === 'ok', isNo: s === 'no', isSkip: s === 'skip',
        aria: it.name + ': ' + L.word + '. Tocá para cambiar, mantené apretado para el detalle',
        down: function () { self.long = false; clearTimeout(self.timer); self.timer = setTimeout(function () { self.long = true; self.setState({ sel: it.id }); }, 500); },
        tap: function () { clearTimeout(self.timer); if (self.long) { self.long = false; return; } setSt(it.id, NEXT[self.state.st[it.id]]); } };
    });
    var ok = items.filter(function (it) { return st[it.id] === 'ok'; }).length;
    var skip = items.filter(function (it) { return st[it.id] === 'skip'; }).length;
    var empty = items.filter(function (it) { return st[it.id] === ''; }).length;
    var base = n - skip;
    var monday = TODAY - 1;
    var week = ['L','M','X','J','V','S','D'].map(function (k, i) {
      var day = monday + i;
      return { k: k, ring: day === TODAY ? '2px solid #1d1d1b' : 'none', fw: day === TODAY ? '700' : '400',
        cells: items.map(function (it) { if (day > TODAY) return '#ffffff'; if (day === TODAY) return LOOK[st[it.id]].mini; return it.data && S[it.data].has(day) ? '#2f9e6b' : '#e3e1da'; }) };
    });
    var sel = this.state.sel && ALL.filter(function (x) { return x.id === self.state.sel; })[0];
    var d = {};
    if (sel) {
      var s = st[sel.id], L = LOOK[s], inf = info(sel);
      d = Object.assign({}, inf, { name: sel.name, sub: (sel.sub ? sel.sub + ' · ' : '') + 'hoy: ' + L.word, bg: s === '' ? '#ffffff' : L.bg, fg: L.fg, hasHow: !!sel.how, how: sel.how || '', breath: sel.breath || '',
        opts: [['ok','Hecho'],['no','No'],['skip','Salteado']].map(function (o) { var on = s === o[0]; return { label: o[1], bg: on ? '#1d1d1b' : '#fff', fg: on ? '#fff' : '#1d1d1b', border: on ? '#1d1d1b' : '#d9d6cc', pick: function () { setSt(sel.id, on ? '' : o[0]); } }; }) });
    }
    var rows = Math.ceil(n / 3);
    return {
      isBoard: !sel, isDetail: !!sel, d: d, tiles: tiles, week: week,
      tileH: (rows <= 3 ? 112 : rows === 4 ? 96 : 84) + 'px',
      countTxt: ok + ' de ' + base, countColor: empty === 0 ? '#2f9e6b' : '#5f5e5a',
      closed: empty === 0,
      closeTitle: ok === base ? 'Día completo' : 'Día cerrado',
      closeTxt: ok + ' cosas hechas hoy' + (skip ? ', ' + skip + ' salteada' + (skip > 1 ? 's' : '') : '') + '. Lo que quedó en no, mañana arranca de cero.',
      cancel: function () { clearTimeout(self.timer); },
      noMenu: function (e) { if (e && e.preventDefault) e.preventDefault(); },
      back: function () { self.setState({ sel: null }); },
      tabs: ['Hoy','Semana','Hábitos','Progreso','Lab','Ajustes'].map(function (k, i) { return { k: k, c: i === 0 ? '#2f7d5b' : '#5f5e5a', w: i === 0 ? '700' : '400' }; })
    };
  }
}

const c=new Component({});let v=c.renderVals();console.log(v.countTxt,v.tiles.length,v.tileH);
c.setState({sel:"lectura"});v=c.renderVals();console.log(v.d.fact,JSON.stringify(v.d.overview));
c.setState({sel:null});const o={};Object.keys(c.state.st).forEach(k=>o[k]="ok");c.setState({st:o});v=c.renderVals();console.log(v.closeTitle,v.closeTxt);
const c2=new Component({count:"15"});console.log(c2.renderVals().tileH, c2.renderVals().tiles.length);