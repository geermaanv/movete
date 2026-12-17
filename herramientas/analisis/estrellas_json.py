"""Genera docs/prototipos/v2.0-estrellas/estrellas.json: estrellas por día (últimos 30 días del historial de Loop)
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
out = {}; d = D.date(2026, 11, 16)
while d <= D.date(2026, 12, 15):
    a = min(2, sum(1 for x in FOCOS if d in done.get(H[x], ())))
    m = min(3, sum(1 for x in EXTRAS if d in done.get(H[x], ())))
    out[d.isoformat()] = [2*a + m, estrellas(2*a + m)]
    d += D.timedelta(days=1)
open(os.path.join(R, 'docs', 'prototipos', 'v2.0-estrellas', 'estrellas.json'), 'w').write(json.dumps(out, separators=(',', ':')))
print(len(out), 'días')
