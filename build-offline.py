#!/usr/bin/env python3
"""Build downloadable copies of the Heera Fab site.

Outputs (in ./download):
  heera-fab-website.html  - ONE self-contained file (photos embedded). Send on WhatsApp.
  heera-fab-website.zip   - folder version: index.html + styles.css + main.js + assets/img
"""

import base64
import pathlib
import shutil
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "download"
OUT.mkdir(exist_ok=True)

html = (ROOT / "index.html").read_text(encoding="utf-8")
css = (ROOT / "styles.css").read_text(encoding="utf-8")
js = (ROOT / "main.js").read_text(encoding="utf-8")
images = sorted((ROOT / "assets" / "img").glob("*.jpg"))

uris = {
    f"assets/img/{p.name}": "data:image/jpeg;base64,"
    + base64.b64encode(p.read_bytes()).decode("ascii")
    for p in images
}


def inline(text: str) -> str:
    for path, uri in uris.items():
        text = text.replace(path, uri)
    return text


# ---------- 1. single file ----------
single = html.replace(
    '<link rel="stylesheet" href="styles.css" />',
    "<style>\n" + inline(css) + "\n</style>",
)
single = single.replace('<script src="main.js"></script>', "<script>\n" + js + "\n</script>")
single = inline(single)
(OUT / "heera-fab-website.html").write_text(single, encoding="utf-8")

# ---------- 2. zip folder ----------
stage = OUT / "heera-fab-website"
if stage.exists():
    shutil.rmtree(stage)
(stage / "assets" / "img").mkdir(parents=True)

shutil.copy(ROOT / "index.html", stage / "index.html")
shutil.copy(ROOT / "styles.css", stage / "styles.css")
shutil.copy(ROOT / "main.js", stage / "main.js")
for p in images:
    shutil.copy(p, stage / "assets" / "img" / p.name)

(stage / "HOW-TO-OPEN.txt").write_text(
    """HEERA FAB LLP - website files
=============================

OPEN ON A COMPUTER
  1. Unzip this folder.
  2. Double-click index.html - it opens in Chrome or any browser.
  Keep the files together: the photos live in the assets/img folder.

OPEN ON A PHONE
  Send "heera-fab-website.html" on WhatsApp and open it with Chrome or
  Safari. That single file carries the photos inside it, so it needs
  nothing else next to it.

NOTES
  - The WhatsApp buttons, phone number and email links all work from the file.
  - The Google map and the fonts need internet. Without it the page still
    works, the map area just stays empty.
""",
    encoding="utf-8",
)

zip_path = OUT / "heera-fab-website.zip"
if zip_path.exists():
    zip_path.unlink()

with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
    for f in sorted(stage.rglob("*")):
        if f.is_file():
            z.write(f, f.relative_to(OUT))

shutil.rmtree(stage)

print("built:")
for f in sorted(OUT.iterdir()):
    print(f"  {f.name}  {f.stat().st_size / 1024:.0f} KB")
