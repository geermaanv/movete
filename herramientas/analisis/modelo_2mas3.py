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

# --- Variante: pool de focos candidatos, cuenta lo que se haga (sin elegir antes) ---
def estado2(a, m, regla_amarillo_1foco):
    if a >= 2 and m >= 2: return 'Completo'
    if a >= 2 or (a == 1 and m >= 3): return 'Verde'
    if m >= 2 or (regla_amarillo_1foco and a >= 1 and m >= 1): return 'Amarillo'
    return 'Rojo'
def pool(nombre, focos, extras, desde, ay):
    d = desde; cnt = C.Counter(); n = 0; porh = C.Counter()
    while d <= END:
        a = sum(1 for x in focos if d in done[H[x]]); m = sum(1 for x in extras if d in done[H[x]])
        cnt[estado2(a, m, ay)] += 1; n += 1
        for x in focos:
            if d in done[H[x]]: porh[x] += 1
        d += D.timedelta(days=1)
    print(f"{nombre} ({n} días, 1 foco+1 extra={'Amarillo' if ay else 'Rojo'}): " + ", ".join(f"{k} {cnt[k]} ({100*cnt[k]//n}%)" for k in ['Completo','Verde','Amarillo','Rojo']))
    print("  días hechos por foco:", dict(porh))
F4 = ['Sentadillas','Bici Fija','Daily Steps','Malasana']
E3 = ['Daily Reading','No Bread','White Noise']
print("\n== Pool de 4 focos candidatos; cuenta lo que se haga ==")
pool("Pool", F4, E3, d0, False)
pool("Pool", F4, E3, d0, True)

# --- Reglas de la tabla pegada por el dueño (2026-12-17) ---
# Verde = 2 focos; Amarillo = al menos 1 foco o al menos 2 extras; Rojo = el resto. Completo = 2 focos y 2+ extras (subnivel de Verde).
def estado3(a, m, v1foco3extras):
    if a >= 2: return 'Completo' if m >= 2 else 'Verde'
    if v1foco3extras and a == 1 and m >= 3: return 'Verde'
    if a >= 1 or m >= 2: return 'Amarillo'
    return 'Rojo'
def tabla(v):
    d = d0; cnt = C.Counter(); n = 0
    while d <= END:
        a = sum(1 for x in F4 if d in done[H[x]]); m = sum(1 for x in E3 if d in done[H[x]])
        cnt[estado3(a, m, v)] += 1; n += 1; d += D.timedelta(days=1)
    print(f"Tabla pegada (1 foco + 3 extras = {'Verde' if v else 'Amarillo'}; {n} días): " + ", ".join(f"{k} {cnt[k]} ({100*cnt[k]//n}%)" for k in ['Completo','Verde','Amarillo','Rojo']))
print("\n== Reglas de la tabla pegada ==")
tabla(False); tabla(True)

# --- Modelo de puntos 2:1 y 5 colores (pegado por el dueño, 2026-12-17) ---
# Foco = 2 puntos (máx. 2 focos), Extra = 1 punto (máx. 3 extras). 7 Celeste, 5-6 Verde, 3-4 Amarillo, 2 Naranja, 0-1 Rojo.
def color(p):
    return 'Celeste' if p >= 7 else 'Verde' if p >= 5 else 'Amarillo' if p >= 3 else 'Naranja' if p >= 2 else 'Rojo'
def puntos(nombre, focos, extras):
    d = d0; cnt = C.Counter(); n = 0
    while d <= END:
        a = min(2, sum(1 for x in focos if d in done[H[x]])); m = min(3, sum(1 for x in extras if d in done[H[x]]))
        cnt[color(2*a + m)] += 1; n += 1; d += D.timedelta(days=1)
    print(f"{nombre} ({n} días): " + ", ".join(f"{k} {cnt[k]} ({100*cnt[k]//n}%)" for k in ['Celeste','Verde','Amarillo','Naranja','Rojo']))
print("\n== Puntos 2:1, 5 colores ==")
puntos("Pool de 4 focos, extras Reading/Bread/White Noise", F4, E3)
puntos("Focos Sentadillas+Bici, extras Reading/Bread/Steps", ['Sentadillas','Bici Fija'], ['Daily Reading','No Bread','Daily Steps'])

# --- Focos definidos por mes (decisión del dueño, 2026-12-17): Sentadillas, Bici Fija, Daily Steps, Comer Despacio ---
# Cuenta lo que se haga: máximo 2 focos y 3 extras por día. Estrellas: 0-1 pts 0; 2 pts 1; 3-4 pts 2; 5-6 pts 3 (buen día); 7 pts 4 (excelente).
def estrellas(p): return 4 if p >= 7 else 3 if p >= 5 else 2 if p >= 3 else 1 if p >= 2 else 0
def mensual(nombre, focos, extras):
    d = d0; cnt = C.Counter(); n = 0
    while d <= END:
        a = min(2, sum(1 for x in focos if d in done[H[x]])); m = min(3, sum(1 for x in extras if d in done[H[x]]))
        cnt[estrellas(2*a + m)] += 1; n += 1; d += D.timedelta(days=1)
    print(f"{nombre} ({n} días): " + ", ".join(f"{k}★ {cnt[k]} ({100*cnt[k]//n}%)" for k in [4,3,2,1,0]) + f" | buen día (3★+): {100*(cnt[3]+cnt[4])//n}%")
print("\n== Focos del mes (4) y estrellas ==")
mensual("Focos: Sentadillas, Bici, Steps, Comer Despacio; extras: Reading, Bread, Malasana, White Noise", ['Sentadillas','Bici Fija','Daily Steps','Comer Despacio'], ['Daily Reading','No Bread','Malasana','White Noise'])
mensual("Igual, con Malasana como foco en lugar de Comer Despacio", ['Sentadillas','Bici Fija','Daily Steps','Malasana'], ['Daily Reading','No Bread','Comer Despacio','White Noise'])

print("\n== Focos: Sentadillas, Bici, Steps, Malasana; extras con Yoga Flow ==")
FM = ['Sentadillas','Bici Fija','Daily Steps','Malasana']
mensual("Extras: Reading, Bread, Yoga Flow, White Noise", FM, ['Daily Reading','No Bread','Yoga Flow','White Noise'])
mensual("Extras: Reading, Bread, Yoga Flow, Comer Despacio", FM, ['Daily Reading','No Bread','Yoga Flow','Comer Despacio'])

print("\n== Pool de 4 focos y 6 extras (5 candidatos hoy), tope 2 focos y 3 extras por día ==")
mensual("Extras: Reading, Bread, Yoga Flow, White Noise, Comer Despacio", FM, ['Daily Reading','No Bread','Yoga Flow','White Noise','Comer Despacio'])

print("\n== Semanas (lun-dom): días con 3★ o más, focos y extras actuales ==")
EX5 = ['Daily Reading','No Bread','Yoga Flow','White Noise','Comer Despacio']
d = D.date(2026, 11, 16)  # lunes
while d + D.timedelta(days=6) <= END:
    k = 0
    for i in range(7):
        x = d + D.timedelta(days=i)
        a = min(2, sum(1 for h in FM if x in done[H[h]])); m = min(3, sum(1 for h in EX5 if x in done[H[h]]))
        if estrellas(2*a + m) >= 3: k += 1
    print(d, f"{k}/7")
    d += D.timedelta(days=7)
