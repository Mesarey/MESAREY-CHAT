"""El cielo real para el horóscopo: fases de la Luna y periodos de Mercurio retrógrado.

    python3 cielo.py --desde 2024 --hasta 2035 --salida calendario.json

- Fases lunares (luna nueva, cuarto creciente, luna llena, cuarto menguante): algoritmo de Jean Meeus,
  «Astronomical Algorithms», cap. 49 (precisión de minutos). Se guardan en fecha de Ciudad de México.
- Mercurio retrógrado: posiciones con los elementos keplerianos aproximados de JPL (Standish, válidos 1800–2050);
  se busca cuándo la longitud geocéntrica de Mercurio deja de avanzar (precisión de ±1 día).
- Signo de cada luna (nueva y llena): longitud de la Luna aproximada con la del Sol (luna nueva = mismo signo que el
  Sol; luna llena = signo opuesto), suficiente para el texto del horóscopo.
El resultado es una tabla fija que comparten generar.py y la app: los dos leen lo mismo, sin cálculos distintos.
"""
import argparse, json, math
from datetime import datetime, timedelta, timezone, date
from pathlib import Path

ROOT = Path(__file__).resolve().parent
CDMX = timezone(timedelta(hours=-6))   # Ciudad de México no usa horario de verano desde 2022
SIGNOS = ['aries', 'tauro', 'geminis', 'cancer', 'leo', 'virgo', 'libra', 'escorpio', 'sagitario', 'capricornio', 'acuario', 'piscis']
rad = math.radians


def jd_a_fecha(jd):
    """Día juliano (TT ≈ UT) → fecha local de Ciudad de México."""
    dt = datetime(2000, 1, 1, 12, tzinfo=timezone.utc) + timedelta(days=jd - 2451545.0)
    return dt.astimezone(CDMX).date()


def fase_jde(k):
    """Meeus cap. 49: JDE de la fase k (entero = luna nueva, +.25 creciente, +.5 llena, +.75 menguante)."""
    T = k / 1236.85
    jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T**2 - 0.000000150 * T**3 + 0.00000000073 * T**4
    E = 1 - 0.002516 * T - 0.0000074 * T**2
    M = rad((2.5534 + 29.10535670 * k - 0.0000014 * T**2) % 360)
    Mp = rad((201.5643 + 385.81693528 * k + 0.0107582 * T**2) % 360)
    F = rad((160.7108 + 390.67050284 * k - 0.0016118 * T**2) % 360)
    Om = rad((124.7746 - 1.56375588 * k + 0.0020672 * T**2) % 360)
    f = k - math.floor(k)
    if f < .01 or f > .99:      # luna nueva
        c = (-0.40720 * math.sin(Mp) + 0.17241 * E * math.sin(M) + 0.01608 * math.sin(2 * Mp) + 0.01039 * math.sin(2 * F)
             + 0.00739 * E * math.sin(Mp - M) - 0.00514 * E * math.sin(Mp + M) + 0.00208 * E * E * math.sin(2 * M)
             - 0.00111 * math.sin(Mp - 2 * F) - 0.00057 * math.sin(Mp + 2 * F) + 0.00056 * E * math.sin(2 * Mp + M)
             - 0.00042 * math.sin(3 * Mp) + 0.00042 * E * math.sin(M + 2 * F) + 0.00038 * E * math.sin(M - 2 * F)
             - 0.00024 * E * math.sin(2 * Mp - M) - 0.00017 * math.sin(Om))
    elif abs(f - .5) < .01:     # luna llena
        c = (-0.40614 * math.sin(Mp) + 0.17302 * E * math.sin(M) + 0.01614 * math.sin(2 * Mp) + 0.01043 * math.sin(2 * F)
             + 0.00734 * E * math.sin(Mp - M) - 0.00515 * E * math.sin(Mp + M) + 0.00209 * E * E * math.sin(2 * M)
             - 0.00111 * math.sin(Mp - 2 * F) - 0.00057 * math.sin(Mp + 2 * F) + 0.00056 * E * math.sin(2 * Mp + M)
             - 0.00042 * math.sin(3 * Mp) + 0.00042 * E * math.sin(M + 2 * F) + 0.00038 * E * math.sin(M - 2 * F)
             - 0.00024 * E * math.sin(2 * Mp - M) - 0.00017 * math.sin(Om))
    else:                       # cuartos
        c = (-0.62801 * math.sin(Mp) + 0.17172 * E * math.sin(M) - 0.01183 * E * math.sin(Mp + M) + 0.00862 * math.sin(2 * Mp)
             + 0.00804 * math.sin(2 * F) + 0.00454 * E * math.sin(Mp - M) + 0.00204 * E * E * math.sin(2 * M)
             - 0.00180 * math.sin(Mp - 2 * F) - 0.00070 * math.sin(Mp + 2 * F) - 0.00040 * math.sin(3 * Mp)
             - 0.00034 * E * math.sin(2 * Mp - M) + 0.00032 * E * math.sin(M + 2 * F) + 0.00032 * E * math.sin(M - 2 * F)
             - 0.00017 * math.sin(Om))
        W = 0.00306 - 0.00038 * E * math.cos(M) + 0.00026 * math.cos(Mp) - 0.00002 * math.cos(Mp - M) + 0.00002 * math.cos(Mp + M) + 0.00002 * math.cos(2 * F)
        c += W if abs(f - .25) < .01 else -W
    return jde + c


def sol_longitud(jd):
    """Longitud eclíptica aparente del Sol (Meeus cap. 25, baja precisión ~0.01°)."""
    T = (jd - 2451545.0) / 36525
    L0 = 280.46646 + 36000.76983 * T
    M = rad(357.52911 + 35999.05029 * T)
    C = (1.914602 - 0.004817 * T) * math.sin(M) + 0.019993 * math.sin(2 * M) + 0.000289 * math.sin(3 * M)
    return (L0 + C) % 360


# Elementos keplerianos aproximados (JPL, Standish): a, e, I, L, varpi, Omega y sus tasas por siglo
ELEM = {
    'mercurio': ((0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593),
                 (0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081)),
    'tierra': ((1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0.0),
               (0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0.0)),
}


def helio(planeta, jd):
    T = (jd - 2451545.0) / 36525
    (a, e, I, L, w, O), (da, de, dI, dL, dw, dO) = ELEM[planeta]
    a += da * T; e += de * T; I += dI * T; L += dL * T; w += dw * T; O += dO * T
    M = math.radians((L - w + 180) % 360 - 180)
    E = M
    for _ in range(12): E = E - (E - e * math.sin(E) - M) / (1 - e * math.cos(E))
    xp, yp = a * (math.cos(E) - e), a * math.sqrt(1 - e * e) * math.sin(E)
    wp, Om, Ir = math.radians(w - O), math.radians(O), math.radians(I)
    x = (math.cos(wp) * math.cos(Om) - math.sin(wp) * math.sin(Om) * math.cos(Ir)) * xp + (-math.sin(wp) * math.cos(Om) - math.cos(wp) * math.sin(Om) * math.cos(Ir)) * yp
    y = (math.cos(wp) * math.sin(Om) + math.sin(wp) * math.cos(Om) * math.cos(Ir)) * xp + (-math.sin(wp) * math.sin(Om) + math.cos(wp) * math.cos(Om) * math.cos(Ir)) * yp
    return x, y


def mercurio_geo(jd):
    mx, my = helio('mercurio', jd); tx, ty = helio('tierra', jd)
    return math.degrees(math.atan2(my - ty, mx - tx)) % 360


def jd_de(d):  # mediodía de Ciudad de México
    return 2451545.0 + (datetime(d.year, d.month, d.day, 18, tzinfo=timezone.utc) - datetime(2000, 1, 1, 12, tzinfo=timezone.utc)).total_seconds() / 86400


def calendario(desde, hasta):
    ini, fin = date(desde, 1, 1), date(hasta, 12, 31)
    nombres = ['nueva', 'creciente', 'llena', 'menguante']
    lunas = []
    k0 = math.floor((desde - 2000) * 12.3685) - 2
    for n in range(int((hasta - desde + 1) * 12.37) + 6):
        for q in range(4):
            k = k0 + n + q / 4
            jde = fase_jde(k); d = jd_a_fecha(jde)
            if ini <= d <= fin:
                sol = sol_longitud(jde)
                lon = sol if q == 0 else (sol + 180) % 360 if q == 2 else (sol + 90) % 360 if q == 1 else (sol + 270) % 360
                lunas.append({'fecha': str(d), 'fase': nombres[q], 'signo': SIGNOS[int(lon // 30)]})
    lunas.sort(key=lambda x: x['fecha'])
    # Mercurio retrógrado: días en que la longitud geocéntrica retrocede
    retro, dentro, d = [], None, ini - timedelta(days=40)
    prev = mercurio_geo(jd_de(d))
    while d <= fin + timedelta(days=40):
        d += timedelta(days=1); lon = mercurio_geo(jd_de(d))
        mov = ((lon - prev + 540) % 360) - 180; prev = lon
        if mov < 0 and dentro is None: dentro = d - timedelta(days=1)
        if mov >= 0 and dentro is not None:
            if dentro <= fin and d >= ini: retro.append({'inicio': str(dentro), 'fin': str(d - timedelta(days=1)), 'signo': SIGNOS[int(mercurio_geo(jd_de(dentro)) // 30)]})
            dentro = None
    return {'desde': desde, 'hasta': hasta, 'zona': 'America/Mexico_City', 'lunas': lunas, 'mercurioRetrogrado': retro}


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--desde', type=int, default=2024)
    ap.add_argument('--hasta', type=int, default=2035)
    ap.add_argument('--salida', type=Path, default=ROOT / 'calendario.json')
    a = ap.parse_args()
    c = calendario(a.desde, a.hasta)
    a.salida.write_text(json.dumps(c, ensure_ascii=False, indent=1), encoding='utf8')
    print(len(c['lunas']), 'fases ·', len(c['mercurioRetrogrado']), 'periodos de Mercurio retrógrado')
