"""Simula el modelo 2+3 (Anclas y Mantenimiento) sobre el historial de Loop.
MAPEO HIPOTÉTICO: qué hábito es ancla o mantenimiento lo decide el dueño; acá es solo para probar las reglas.
Reglas: Completo = 2 anclas y 2+ chicas; Verde = 2 anclas, o 1 ancla y 3 chicas; Amarillo = 2+ chicas; Rojo = el resto."""
import sqlite3, datetime as D, os, collections as C
c = sqlite3.connect(os.path.join(os.path.dirname(__file__), '..', '..', 'datos', 'loop.db'))
H = {r[1]: r[0] for r in c.execute("select id,name from Habits where archived=0")}
day = lambda ms: D.datetime.fromtimestamp(ms/1000, D.timezone.utc).date()
done = C.defaultdict(set)
for h, ts, v in c.execute("select habit,timestamp,value from Repetitions"):
    if v in (2, 3) or v > 3: done[h].add(day(ts))
END = D.date(2026, 12, 15)
def estado(a, m):
    if a >= 2 and m >= 2: return 'Completo'
    if a >= 2 or (a == 1 and m >= 3): return 'Verde'
    if m >= 2: return 'Amarillo'
    return 'Rojo'
def correr(nombre, anclas, chicas, desde):
    d = desde; cnt = C.Counter(); n = 0
    while d <= END:
        a = sum(1 for x in anclas if d in done[H[x]]); m = sum(1 for x in chicas if d in done[H[x]])
        cnt[estado(a, m)] += 1; n += 1; d += D.timedelta(days=1)
    print(f"{nombre} ({n} días desde {desde}): " + ", ".join(f"{k} {cnt[k]} ({100*cnt[k]//n}%)" for k in ['Completo','Verde','Amarillo','Rojo']))
    print("  Anclas:", anclas, "| Chicas:", chicas)
d0 = D.date(2026, 11, 16)
correr("Mapeo 1", ['Sentadillas','Bici Fija'], ['Daily Reading','No Bread','Daily Steps'], d0)
correr("Mapeo 2", ['Sentadillas','Daily Steps'], ['No Bread','Daily Reading','Malasana'], d0)
correr("Mapeo 3", ['Malasana','Bici Fija'], ['No Bread','Daily Steps','Sentadillas'], d0)
