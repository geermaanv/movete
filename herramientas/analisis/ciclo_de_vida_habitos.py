"""Ciclo de vida de los hábitos en el historial de Loop: cuánto duran y cómo terminan.
Para cada hábito: primer y último registro, tasa de hechos en las últimas 8 semanas de actividad y en la primera mitad."""
import sqlite3, datetime as D, os
c = sqlite3.connect(os.path.join(os.path.dirname(__file__), '..', '..', 'datos', 'loop.db'))
day = lambda ms: D.datetime.fromtimestamp(ms/1000, D.timezone.utc).date()
END = D.date(2026, 12, 15)
print(f"{'hábito':24s} {'estado':9s} {'inicio':10s} {'último':10s} {'días':>5s} {'tasa 1ª mitad':>13s} {'tasa últ. 8 sem':>15s}")
for hid, name, arch in c.execute("select id,name,archived from Habits order by archived desc, id"):
    reps = [(day(ts), v) for ts, v in c.execute("select timestamp,value from Repetitions where habit=?", (hid,))]
    if not reps: continue
    done = {d for d, v in reps if v in (2, 3) or v > 3}
    a = min(d for d, _ in reps); b = max(d for d, _ in reps)
    span = (b - a).days + 1; mid = a + D.timedelta(days=span//2)
    def tasa(x, y):
        n = (y - x).days + 1
        return 100*sum(1 for d in done if x <= d <= y)/n if n > 0 else 0
    ult = max(a, b - D.timedelta(days=55))
    print(f"{name:24s} {'archivado' if arch else 'activo':9s} {a} {b} {span:5d} {tasa(a, mid):12.0f}% {tasa(ult, b):14.0f}%")
