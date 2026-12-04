# Horóscopo de Alaira · contenido y generador

Versión bilingüe (es-MX / en) del paquete **KURA_Horoscopo_MVP**. Mantiene su contrato (signos, lecturas por signo y periodo con cuatro áreas, compatibilidad por par) y su método: contenido editorial simbólico, sin efemérides ni carta natal. Las estrellas y los porcentajes son una guía para reflexionar; no miden ni predicen nada.

## Archivos
- `corpus.json`: **todos los textos**, en español e inglés.
  - Por signo: 8 temas (título, resumen, cuerpo, acción, pregunta y afirmación) y 2 tonos.
  - Por área: Dinero 12, Amor 13, Proyectos 11 y Personal 12 lecturas.
  - Compatibilidad: 10 reflexiones de pareja y la explicación de cada separación zodiacal.
  - Base de las barras de compatibilidad.
- `generar.py`: genera el feed JSON. Es el mismo algoritmo que usa la app.
- `auditar.py`: valida el corpus (estructura, idiomas, reglas de voz) y comprueba que nada se repita durante un año.
- `cielo.py` y `calendario.json`: el cielo real 2024–2035 (fases lunares con su signo y Mercurio retrógrado), calculado con Meeus y JPL.
- `INSTRUCCIONES_CONTENIDO.md`: **cómo alimentar el horóscopo** (reglas de voz, estructura, prompts para Codex, metas de contenido).
- `AUDITORIA.md`: hallazgos y estado del contenido.
- `../js/horoscopo-corpus.js`: el corpus exportado para la app. Se genera, no se edita a mano.
- `../js/horoscopo.js`: el mismo cálculo en el teléfono. Usa la misma rotación y el mismo SHA-256 para los indicadores; da resultados idénticos a `generar.py`.

## Cómo se arma una lectura
- **Elección del tema:** cada signo tiene 8 temas basados en su forma de ser (elemento y modalidad). Se elige uno por periodo con la rotación de abajo; la semana va de lunes a domingo y el mes es el del calendario.
- **Indicadores:** Energía, Amor y Enfoque van de 1 a 5 estrellas.
- **Áreas:** cada área toma una de sus lecturas (con la rotación de abajo) y le suma una frase con el tono del signo. Amor tiene el mismo nivel en la vista general y en Por área.
- **Detalle (Mi día):** tres párrafos (el tema del signo, una idea práctica de un área y un cierre según el periodo), más el consejo, la pregunta y la afirmación.
- **Compatibilidad:**
  - Las barras de Comunicación, Emoción y Valores parten de una base según la separación zodiacal (0 a 6 signos), con una pequeña variación por periodo.
  - La afinidad es el promedio redondeado de las tres barras.
  - El resultado no depende del orden de los signos.
  - El botón del centro es un ciclo: tu mejor afinidad del periodo, luego tu mayor reto (la afinidad más baja) y después regresa al signo que tenías. Los dos extremos pueden incluir tu propio signo.
  - El signo opuesto del zodiaco (seis lugares adelante) se sigue publicando en el feed, en el campo `opuesto` de cada signo.

## Rotación sin repeticiones
La elección de temas, áreas y reflexiones de pareja **no es al azar**. La función `rotacion()` hace lo mismo en `generar.py` y en `js/horoscopo.js`:
- **Hoy, Semana y Mes:** el mismo día siempre muestran textos distintos.
- **Mes:** nunca repite al mes anterior.
- **Semana:** no repite las dos semanas anteriores.
- **Día:** no repite lo que salió en sus últimos días: 3 para los temas y 5 o 6 para las áreas y las parejas.
- **Base de cálculo:** las secuencias parten del lunes 1 de enero de 2024. Así, lo que se mostró ayer es siempre lo que el cálculo considera «ayer».

Auditoría de un año (`python3 auditar.py --desde 2026-12-01 --dias 365`), repetida con el mismo resultado desde junio de 2027 y marzo de 2029:
- **0 repeticiones** de los tipos que revisa el script:
  - Hoy, Semana y Mes iguales, en la lectura, las áreas y la compatibilidad.
  - Un día, una semana o un mes igual al anterior.
  - Las 78 parejas.
- Cada signo recibe **363 a 365 lecturas diarias distintas** al año (tema más las cuatro áreas).
- El mismo tema de un signo vuelve como mínimo a los 4 días (7.8 en promedio).
- Una misma frase de área vuelve como mínimo a los 7 días (11.8 en promedio).

**Límite honesto:** la combinación del día es nueva cada día, pero las frases sueltas sí vuelven a aparecer (un tema cada ~8 días, una frase de área cada ~12). Para que una frase tarde más en volver hay que ampliar `corpus.json`. Por ejemplo, con 16 temas por signo un tema tardaría ~15 días en volver. Basta con agregar filas: la rotación se ajusta sola. Corre `auditar.py` después de cada ampliación.

## Voz de Alaira
- Horóscopo clásico (ver `CODEX_REESCRITURA_V3.md`): pronóstico del signo + consejo de vida, nunca escenas con objetos. Español neutro latinoamericano, de tú, cálido y concreto. Nada que solo se entienda en un país (fechas patrias, comidas típicas, modismos como «platicar», «mandado», «chamarra», «camión», «colonia»). `auditar.py` lo revisa.
- Palabras de todos los días, sin términos rebuscados ni promesas.
- Cada texto deja una acción pequeña y realista.
- Amor incluye soltería y cualquier tipo de vínculo, y nunca adivina lo que siente otra persona.
- Dinero no habla de inversiones ni pronósticos.
- Personal no diagnostica.

## Comandos
```sh
python3 generar.py --exportar-js ../js/horoscopo-corpus.js   # después de editar corpus.json
python3 generar.py --fecha 2026-12-01 --dias 14 --idioma es --salida feed.es.json
python3 generar.py --idioma en --salida feed.en.json
```

## Publicación (cuando exista backend)
- Correr `generar.py` después de la medianoche de Ciudad de México y publicar el feed.
- Si el texto de un registro cambia, subir `version` en `corpus.json`. Los guardados conservan su copia y su revisión.
- Mientras no haya backend, la app calcula lo mismo en el teléfono, sin pedir nada a la red.

## Ampliar el contenido
- Agrega filas en `corpus.json`, siempre las dos lenguas.
- Reglas de las áreas:
  - Resumen de 8–15 palabras.
  - Lectura de 30–55 palabras.
  - Consejo accionable de 5–15 palabras.
- Después vuelve a exportar el JS.
- Al crecer las listas cambia qué texto toca cada día, pero no el contrato.
