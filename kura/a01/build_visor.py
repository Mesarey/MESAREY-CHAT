"""Arma la versión del visor (artifact): app.html y styles.css.

- three y gsap salen de la CDN.
- Cada módulo de js/ y cada archivo de assets/ que citan el HTML y el CSS lleva «?v=<huella del contenido>»,
  así ningún teléfono se queda con una versión vieja en caché cuando un archivo cambia.
  Los módulos se versionan con el import map (también los que importa otro módulo).
Uso: python3 build_visor.py   (desde kura/a01; la carpeta _artifact/ no va en git)
"""
import hashlib, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / '_artifact'
huella = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()[:10]

def versiona_assets(texto):
    def rep(m):
        ruta = m.group(1)
        f = ROOT / ruta
        return f'{ruta}?v={huella(f)}' if f.is_file() else ruta
    return re.sub(r'(?<![\w/.])((?:assets|audio|data)/[\w./-]+\.(?:webp|png|jpe?g|svg|woff2|wav|mp3|json|glb))(?:\?v=[\w]+)?', rep, texto)

html = (ROOT / 'index.html').read_text()
css = (ROOT / 'styles.css').read_text()

imports = {'three': 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js',
           'three/addons/': 'https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/'}
for f in sorted((ROOT / 'js').glob('*.js')):
    imports[f'./js/{f.name}'] = f'./js/{f.name}?v={huella(f)}'
old_map = '{ "imports": { "three": "./vendor/three.module.js", "three/addons/": "./vendor/jsm/" } }'
assert old_map in html
html = html.replace(old_map, json.dumps({'imports': imports}))
html = html.replace('<script src="vendor/gsap.min.js"></script>', '<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>')
html = html.replace('<script type="module" src="js/main.js"></script>', f'<script type="module" src="./js/main.js?v={huella(ROOT / "js/main.js")}"></script>')
html = html.replace('href="styles.css"', f'href="styles.css?v={hashlib.sha256(versiona_assets(css).encode()).hexdigest()[:10]}"')
html = versiona_assets(html)

(OUT / 'app.html').write_text(html)
# el visor abre app.html con la huella de esta versión (el iframe tampoco se queda con una copia vieja)
vh = hashlib.sha256(html.encode()).hexdigest()[:10]
# el visor sale siempre de visor.html (así sus cambios, como las secciones del panel, llegan al artifact)
visor = (pathlib.Path(__file__).resolve().parent / 'visor.html').read_text().replace('src="index.html"', 'src="app.html"')
visor = re.sub(r"app\.html(\?v=\w+)?", f'app.html?v={vh}', visor)
(OUT / 'index.html').write_text(visor)
(OUT / 'styles.css').write_text(versiona_assets(css))
print('app.html y styles.css listos;', len(imports) - 2, 'módulos versionados')
