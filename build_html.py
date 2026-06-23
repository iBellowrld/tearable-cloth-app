#!/usr/bin/env python3
"""Build final www/index.html by assembling all pieces from template.html.

Paths are resolved relative to this script so the build cannot accidentally
read from or write to another local copy of the project.
"""
import os
from pathlib import Path

BASE = Path(__file__).resolve().parent
CANVAS2_SOURCE = Path(
    os.environ.get("TEARABLE_CANVAS2_SOURCE", BASE.parent / "canvas 2")
).resolve()


def read_text(path: Path) -> str:
    try:
        return path.read_text(encoding='utf-8')
    except FileNotFoundError as exc:
        raise FileNotFoundError(
            f"Required build input not found: {path}\n"
            "If this is an external Canvas 2 source file, set "
            "TEARABLE_CANVAS2_SOURCE to the directory containing app.js and style.css."
        ) from exc


# Read minified Lottie JSONs
splash_anim = read_text(BASE / 'www' / 'splash_anim.txt').strip()
loading_anim = read_text(BASE / 'www' / 'loading_anim.txt').strip()

# Read Canvas 2 app.js/style.css from an explicit or sibling source directory.
canvas2_js = read_text(CANVAS2_SOURCE / 'app.js')
canvas2_css = read_text(CANVAS2_SOURCE / 'style.css')

# Canvas 2 JS with asset path updates, ID fixes, and no auto-start
canvas2_js = canvas2_js.replace(
    "'assets/textures/", "'./canvas2/assets/textures/"
).replace(
    "'assets/data/", "'./canvas2/assets/data/"
).replace(
    "url('assets/fonts/", "url('./canvas2/assets/fonts/"
).replace(
    "document.getElementById('drop-zone')", "document.getElementById('canvas2-drop-zone')"
).replace(
    "document.getElementById('file-input')", "document.getElementById('canvas2-file-input')"
).replace(
    "document.getElementById('btn-reset')", "document.getElementById('canvas2-btn-reset')"
).replace(
    "loop();\n", "// loop() started via _startCanvas2()\n"
).replace(
    "requestAnimationFrame(loop);", "// RAF handled by c2Loop wrapper"
)

# Scoped Canvas 2 CSS
canvas2_css_scoped = canvas2_css.replace(
    "url('assets/fonts/", "url('./canvas2/assets/fonts/"
)

# Read template
html = read_text(BASE / 'template.html')

# Inject canvas2 JS
html = html.replace('__CANVAS2_JS__', canvas2_js)

# Inject Lottie animation data
html = html.replace(
    "''' + splash_anim + '''\n''' + loading_anim + '''",
    splash_anim + '\n' + loading_anim
)

# Inject canvas2 scoped CSS
html = html.replace(
    "''' + canvas2_css_scoped + r'''",
    canvas2_css_scoped
)

# Write output
out_path = BASE / 'www' / 'index.html'
out_path.write_text(html, encoding='utf-8')

print('Done')
print(f'Project root: {BASE}')
print(f'Canvas 2 source: {CANVAS2_SOURCE}')
print(f'www/index.html written, {len(html)} bytes')
