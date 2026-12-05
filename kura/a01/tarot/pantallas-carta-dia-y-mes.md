# Cartas de Alaira — Contenido para Día y Mes (v2)

Fuente de datos: `cartas-de-alaira.json` (78 cartas).
Este documento define **qué texto de cada carta se usa** en la carta del día y en la lectura del mes.

---

## 0. Reglas de voz

1. **Tú, cercano y claro.** Como una amiga que ya pasó por ahí.
2. **Frases cortas.** Una idea por frase. Máximo ~20 palabras.
3. **Nunca afirma nada sobre quien la lee.** No "algo te dolió", sino "si algo te dolió…". La carta propone; no adivina.
4. **Nunca predice.** Prohibido: destino, energía, universo, señal, presagio, "te va a pasar", "este mes vas a…".
5. **Lenguaje neutro en género.** Evitar "cansado/a", "solo/a", "listo/a" referidos a la persona.
6. **Acciones posibles.** Algo que se pueda hacer en minutos o con un gesto concreto.
7. **Sin culpa.** Nada de "deberías" ni "tienes que". Mejor: "prueba", "elige", "date".
8. **Español neutro con calidez mexicana.**
9. **Nunca aparecen** las palabras *tarot*, *arcano*, *hito*, *destino* o *invertida*.

---

## 1. Carta del Día (1 carta)

| Parte de la carta | Campo | Ejemplo (La Luciérnaga) |
|---|---|---|
| Nombre | `nombre` | La Luciérnaga |
| Etiqueta | tabla de etiquetas | Carta mayor |
| Lectura | `mensaje` | Las ganas vuelven con algo pequeño que te importe. |
| Movimiento de hoy | `accion` | Elige una cosa que sí te importa y dedícale un rato hoy. |
| Detrás de la carta | `esencia` + `lore` | **Recuperar las ganas.** En las noches más oscuras del valle, las luciérnagas marcan el camino. |

En el Día **no se usan** `cuidado` ni `accion_mes`.

### Etiquetas de camino
| `camino` | Etiqueta | Color |
|---|---|---|
| mayor | Carta mayor | dorado |
| impulso | Camino del Impulso | ámbar |
| vinculo | Camino del Vínculo | azul lago |
| claridad | Camino de la Claridad | gris nube |
| base | Camino de la Base | verde tierra |

---

## 2. Lectura del Mes (3 cartas)

Cada posición usa **un campo distinto** de su carta:

| Posición | Título | Campo | Sentido |
|---|---|---|---|
| 1 | **Lo que te toca cuidar** | `mensaje` | Una idea para tener presente |
| 2 | **Lo que vas a practicar** | `accion_mes` | Un hábito para todo el mes |
| 3 | **Lo que conviene ajustar** | `cuidado` | Un consejo para no irse al extremo |

### Tu mes en una línea

> **Tu foco de {mes}:** {accion_mes de la carta 2}
> *Te acompañan {nombre_1}, {nombre_2} y {nombre_3}.*

### Ejemplo
Cartas: **La Mochila Llena · El Oficio · La Niebla**

1. **Lo que te toca cuidar** — La Mochila Llena
   Cargar con todo no siempre es la mejor forma de llegar.
2. **Lo que vas a practicar** — El Oficio
   Practica la misma habilidad varias veces por semana.
3. **Lo que conviene ajustar** — La Niebla
   Una suposición se aclara mejor preguntando que imaginando.

**Tu foco de diciembre:** Practica la misma habilidad varias veces por semana.
*Te acompañan La Mochila Llena, El Oficio y La Niebla.*

---

## 3. Campos solo internos
- `guia_tarot`: correspondencia de diseño, nunca visible.
- `visual`: descripción para ilustración, nunca visible como texto.
