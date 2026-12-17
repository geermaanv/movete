"""Análisis del historial de Loop (datos/loop.db): qué es un día "completo".
Uso: python3 herramientas/analisis/loop_dia_bueno.py
Solo lee datos; no modifica nada. Hecho = valor 2 o 3, o valor numérico > 3 (hábitos con cantidad)."""
import sqlite3, datetime as D, itertools, statistics as S, sys, os
DB = os.path.join(os.path.dirname(__file__), '..', '..', 'datos', 'loop.db')
c = sqlite3.connect(DB)
H = {r[0]: r[1] for r in c.execute("select id,name from Habits where archived=0")}
day = lambda ms: D.datetime.fromtimestamp(ms/1000, D.timezone.utc).date()
done = {h: set() for h in H}; first = {}; last = {}
for h, ts, v in c.execute("select habit,timestamp,value from Repetitions"):
    if h not in H: continue
    d = day(ts); first[h] = min(first.get(h, d), d); last[h] = max(last.get(h, d), d)
    if v in (2, 3) or v > 3: done[h].add(d)
END = max(last.values())
def days(a, b):
    d = a
    while d <= b: yield d; d += D.timedelta(days=1)
def pct(x, n): return f"{100*x/n:.0f}%" if n else "-"
print("Fin de datos:", END)
print("\n== Por hábito: días hechos / días desde su inicio (últimos 60 días) ==")
W0 = END - D.timedelta(days=59)
rates = {}
for h, n in sorted(H.items(), key=lambda x: x[1]):
    a = max(first[h], W0); N = (END - a).days + 1
    k = sum(1 for d in days(a, END) if d in done[h]); rates[h] = k/N
    print(f"{n:18s} {k:3d}/{N:3d} {pct(k,N):>5}  último registro {last[h]}")
# Núcleo: hábitos con registro en los últimos 30 días
core = [h for h in H if (END - last[h]).days <= 30]
print("\nHábitos vigentes (registro en los últimos 30 días):", ", ".join(H[h] for h in core))
A = max(first[h] for h in core)  # desde que todos existen
print("Todos vigentes desde:", A, f"({(END-A).days+1} días)")
dist = {}
for d in days(A, END):
    k = sum(1 for h in core if d in done[h]); dist[k] = dist.get(k, 0) + 1
N = sum(dist.values()); print(f"\n== Distribución de hábitos hechos por día ({N} días, de {len(core)}) ==")
for k in sorted(dist, reverse=True): print(f"{k:2d} hechos: {dist[k]:3d} días ({pct(dist[k],N)})")
full = dist.get(len(core), 0); print(f"Día completo ({len(core)}/{len(core)}): {full} ({pct(full,N)}); mediana de hechos: {S.median([k for k,v in dist.items() for _ in range(v)])}")
# Largo plazo: hábitos con >=300 días de historia, desde 2026-01-01
print("\n== Hábitos estables (con inicio antes de 2026-01-02), 2026-01-01 hasta fin ==")
st = [h for h in H if first[h] <= D.date(2026,1,1)]
print(", ".join(H[h] for h in st))
base = D.date(2026,1,1)
rows = {d: {h: (d in done[h]) for h in st} for d in days(base, END)}
print("Tasa por hábito:", {H[h]: pct(sum(r[h] for r in rows.values()), len(rows)) for h in st})
print("\n== Si falla X, ¿qué pasa con el resto? (promedio de los otros hechos) ==")
for x in st:
    on = [sum(r[h] for h in st if h != x)/(len(st)-1) for r in rows.values() if r[x]]
    off = [sum(r[h] for h in st if h != x)/(len(st)-1) for r in rows.values() if not r[x]]
    print(f"{H[x]:14s} hecho -> otros {100*S.mean(on):.0f}% ({len(on)} días) | no hecho -> otros {100*S.mean(off):.0f}% ({len(off)} días)")
print("\n== Correlación entre pares (phi), hábitos estables ==")
def phi(a, b):
    n11=sum(1 for r in rows.values() if r[a] and r[b]); n10=sum(1 for r in rows.values() if r[a] and not r[b])
    n01=sum(1 for r in rows.values() if not r[a] and r[b]); n00=sum(1 for r in rows.values() if not r[a] and not r[b])
    d=((n11+n10)*(n01+n00)*(n11+n01)*(n10+n00))**.5
    return (n11*n00-n10*n01)/d if d else 0
ps = sorted(((phi(a,b),a,b) for a,b in itertools.combinations(st,2)), reverse=True)
for p,a,b in ps: print(f"{p:+.2f}  {H[a]} / {H[b]}")
print("\n== Día de la semana: hábitos hechos promedio (vigentes) ==")
names = ['lun','mar','mié','jue','vie','sáb','dom']; by = {i: [] for i in range(7)}
for d in days(A, END): by[d.weekday()].append(sum(1 for h in core if d in done[h]))
for i in range(7): print(f"{names[i]} {S.mean(by[i]):.1f} (n={len(by[i])})")
print("\n== Rachas de días completos (todos los vigentes) ==")
best=cur=0; streaks=[]
for d in days(A, END):
    if all(d in done[h] for h in core): cur += 1
    else:
        if cur: streaks.append(cur)
        cur = 0
if cur: streaks.append(cur)
print("Rachas (días):", streaks, "| más larga:", max(streaks) if streaks else 0)
print("\n== Núcleo candidato: los 4 más constantes en los últimos 60 días ==")
top = sorted(core, key=lambda h: -rates[h])[:4]
print(", ".join(H[h] for h in top))
dd = [sum(1 for h in top if d in done[h]) for d in days(W0, END)]
for k in range(4, -1, -1): print(f"{k}/4: {dd.count(k)} días ({pct(dd.count(k), len(dd))})")
print("\n== Semanas (lun-dom, completas desde 2026-09-21): días con 4/4 del núcleo ==")
d = D.date(2026,9,21)
while d + D.timedelta(days=6) <= END:
    ws = [d + D.timedelta(days=i) for i in range(7)]
    print(d, sum(1 for x in ws if all(x in done[h] for h in top)), "días 4/4;", sum(1 for x in ws if sum(1 for h in top if x in done[h]) >= 3), "días >=3/4")
    d += D.timedelta(days=7)
