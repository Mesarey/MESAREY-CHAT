"""Auditoría del horóscopo: comprueba que el contenido no se repita durante un año.

    python3 auditar.py --desde 2026-12-01 --dias 365

Revisa, para los 12 signos y las 78 parejas:
- que Hoy, Semana y Mes nunca digan lo mismo el mismo día (lectura, áreas y compatibilidad);
- que ningún día repita al anterior, ninguna semana a la anterior y ningún mes al anterior;
- cada cuántos días vuelve a salir el mismo tema o la misma frase de un área;
- cuántas lecturas diarias distintas recibe cada signo en el periodo.
Sale con código 1 si encuentra repeticiones."""
import argparse
from datetime import date, timedelta
from generar import reading, pair, ORDER

ap = argparse.ArgumentParser()
ap.add_argument('--desde', type=date.fromisoformat, default=date.today())
ap.add_argument('--dias', type=int, default=365)
a = ap.parse_args()
dias = [a.desde + timedelta(days=t) for t in range(a.dias)]
fallas, unicas, gap_tema, gap_area = {}, [], [], []
def falla(k): fallas[k] = fallas.get(k, 0) + 1
for i in range(12):
    vistas, ult, ult_a, prev, prev_s, prev_m = set(), {}, {}, None, None, None
    for t, d in enumerate(dias):
        h, s, m = (reading(d, p, i, 'es') for p in ('hoy', 'semana', 'mes'))
        if len({h['resumen'], s['resumen'], m['resumen']}) < 3: falla('hoy/semana/mes iguales')
        for ar in ORDER:
            if len({h['areas'][ar]['resumen'], s['areas'][ar]['resumen'], m['areas'][ar]['resumen']}) < 3: falla(f'área {ar}: hoy/semana/mes iguales')
            k = ar + h['areas'][ar]['resumen']
            if k in ult_a: gap_area.append(t - ult_a[k])
            ult_a[k] = t
        if prev and prev['resumen'] == h['resumen']: falla('día igual al anterior')
        if prev and any(prev['areas'][ar]['resumen'] == h['areas'][ar]['resumen'] for ar in ORDER): falla('área igual al día anterior')
        if prev_s and prev_s['inicio'] != s['inicio'] and prev_s['resumen'] == s['resumen']: falla('semana igual a la anterior')
        if prev_m and prev_m['inicio'] != m['inicio'] and prev_m['resumen'] == m['resumen']: falla('mes igual al anterior')
        if h['resumen'] in ult: gap_tema.append(t - ult[h['resumen']])
        ult[h['resumen']] = t
        vistas.add(h['resumen'] + '|' + '|'.join(h['areas'][ar]['resumen'] for ar in ORDER))
        prev, prev_s, prev_m = h, s, m
    unicas.append(len(vistas))
for i in range(12):
    for j in range(i, 12):
        prev = None
        for d in dias[:120]:
            r = [pair(d, p, i, j, 'es')['resumen'] for p in ('hoy', 'semana', 'mes')]
            if len(set(r)) < 3: falla('compatibilidad hoy/semana/mes iguales')
            if prev == r[0]: falla('compatibilidad igual al día anterior')
            prev = r[0]
print(f'{a.dias} días desde {a.desde}')
print('lecturas diarias distintas por signo:', min(unicas), 'a', max(unicas))
print('días hasta repetir el tema de un signo: mínimo', min(gap_tema), '· promedio', round(sum(gap_tema) / len(gap_tema), 1))
print('días hasta repetir una frase de área: mínimo', min(gap_area), '· promedio', round(sum(gap_area) / len(gap_area), 1))
print('repeticiones:', fallas or 'ninguna')
raise SystemExit(1 if fallas else 0)
