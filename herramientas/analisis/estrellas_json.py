"""Genera docs/prototipos/v2.0-estrellas/estrellas.json: estrellas por día (todo 2026 del historial de Loop)
con los focos y extras actuales del dueño. Mismas reglas que definicion-de-hecho.md §2."""
import sqlite3, datetime as D, os, json
R = os.path.join(os.path.dirname(__file__), '..', '..')
c = sqlite3.connect(os.path.join(R, 'datos', 'loop.db'))
H = {r[1]: r[0] for r in c.execute("select id,name from Habits where archived=0")}
day = lambda ms: D.datetime.fromtimestamp(ms/1000, D.timezone.utc).date()
done = {}
for h, ts, v in c.execute("select habit,timestamp,value from Repetitions"):
    if v in (2, 3) or v > 3: done.setdefault(h, set()).add(day(ts))
FOCOS = ['Sentadillas', 'Bici Fija', 'Daily Steps', 'Malasana']
EXTRAS = ['Daily Reading', 'No Bread', 'Yoga Flow', 'White Noise', 'Comer Despacio']
def estrellas(p): return 4 if p >= 7 else 3 if p >= 5 else 2 if p >= 3 else 1 if p >= 2 else 0
out = {}; d = D.date(2026, 1, 1)
while d <= D.date(2026, 12, 15):
    a = min(2, sum(1 for x in FOCOS if d in done.get(H[x], ())))
    m = min(3, sum(1 for x in EXTRAS if d in done.get(H[x], ())))
    out[d.isoformat()] = [2*a + m, estrellas(2*a + m)]
    d += D.timedelta(days=1)
open(os.path.join(R, 'docs', 'prototipos', 'v2.0-estrellas', 'estrellas.json'), 'w').write(json.dumps(out, separators=(',', ':')))
print(len(out), 'días')

# Estadística del año para la casilla ("% del año - veces"), igual que yearStat() de src/logic/board.ts:
# días hechos del 1-ene hasta el último día con datos, sobre los días transcurridos del año.
IDS = {'Sentadillas': 'sentadillas', 'Bici Fija': 'bici', 'Daily Steps': 'pasos', 'Malasana': 'malasana', 'Daily Reading': 'lectura',
       'No Bread': 'sinpan', 'Yoga Flow': 'yoga', 'White Noise': 'ruido', 'Comer Despacio': 'despacio'}
fin = D.date(2026, 12, 15); dias = (fin - D.date(2026, 1, 1)).days + 1
anio = {'dias': dias}
for nombre, i in IDS.items():
    n = sum(1 for d in done.get(H[nombre], ()) if D.date(2026, 1, 1) <= d <= fin)
    anio[i] = n
open(os.path.join(R, 'docs', 'prototipos', 'v2.0-estrellas', 'anio.json'), 'w').write(json.dumps(anio, separators=(',', ':')))
print('anio:', anio)

# Veces por hábito y por mes (para las estadísticas del mes que se está viendo en Hoy).
meses = {}
for nombre, i in IDS.items():
    for d in done.get(H[nombre], ()):
        if D.date(2026, 1, 1) <= d <= fin:
            k = '%d-%02d' % (d.year, d.month)
            meses.setdefault(k, {'dias': 0}); meses[k][i] = meses[k].get(i, 0) + 1
d = D.date(2026, 1, 1)
while d <= fin:
    k = '%d-%02d' % (d.year, d.month); meses.setdefault(k, {'dias': 0}); meses[k]['dias'] += 1; d += D.timedelta(days=1)
for k in meses:
    for i in IDS.values(): meses[k].setdefault(i, 0)
open(os.path.join(R, 'docs', 'prototipos', 'v2.0-estrellas', 'meses.json'), 'w').write(json.dumps(meses, separators=(',', ':'), sort_keys=True))
print('meses:', len(meses))

# Registro por hábito: últimos 30 días (16-nov a 15-dic) como texto de 0 y 1, para el detalle del hábito.
reg = {}
ini = D.date(2026, 11, 16)
for nombre, i in IDS.items():
    reg[i] = ''.join('1' if (ini + D.timedelta(days=k)) in done.get(H[nombre], ()) else '0' for k in range(30))
open(os.path.join(R, 'docs', 'prototipos', 'v2.0-estrellas', 'registro.json'), 'w').write(json.dumps(reg, separators=(',', ':'), sort_keys=True))
print('registro:', {k: v.count('1') for k, v in reg.items()})
