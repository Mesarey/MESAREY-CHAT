# Horóscopo de Alaira · contenido y generador

Versión bilingüe (es-MX / en) del paquete **KURA_Horoscopo_MVP**. Mantiene su contrato (signos, lecturas por signo y periodo con cuatro áreas, compatibilidad por par) y su método: contenido editorial simbólico, sin efemérides ni carta natal. Las estrellas y los porcentajes son una guía para reflexionar; no miden ni predicen nada.

## Archivos
- `corpus.json`: **todos los textos**, en español e inglés.
  - Por signo: 4 temas (título, resumen, cuerpo, acción, pregunta y afirmación) y 2 tonos.
  - Por área (Dinero, Amor, Proyectos, Personal): 6 lecturas.
  - Compatibilidad: 6 reflexiones de pareja y la explicación de cada separación zodiacal.
  - Base de las barras de compatibilidad.
- `generar.py`: genera el feed JSON. Es el mismo algoritmo que usa la app.
- `../js/horoscopo-corpus.js`: el corpus exportado para la app. Se genera, no se edita a mano.
- `../js/horoscopo.js`: el mismo cálculo en el teléfono. Usa SHA-256 por signo, periodo y fecha; da resultados idénticos a `generar.py`.

## Cómo se arma una lectura
- **Elección del tema:** cada signo tiene 4 temas basados en su forma de ser (elemento y modalidad). Se elige uno por periodo; la semana va de lunes a domingo y el mes es el del calendario.
- **Indicadores:** Energía, Amor y Enfoque van de 1 a 5 estrellas.
- **Áreas:** cada área toma una de sus 6 lecturas y le suma una frase con el tono del signo. Amor tiene el mismo nivel en la vista general y en Por área.
- **Detalle (Mi día):** tres párrafos (el tema del signo, una idea práctica de un área y un cierre según el periodo), más el consejo, la pregunta y la afirmación.
- **Compatibilidad:**
  - Las barras de Comunicación, Emoción y Valores parten de una base según la separación zodiacal (0 a 6 signos), con una pequeña variación por periodo.
  - La afinidad es el promedio redondeado de las tres barras.
  - El resultado no depende del orden de los signos.
  - «Opuesto» es el signo seis lugares adelante.

## Voz de Alaira
- Español de México, de tú, cálida y concreta.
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
