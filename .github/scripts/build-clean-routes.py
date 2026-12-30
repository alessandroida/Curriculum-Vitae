#!/usr/bin/env python3
"""Build directory URLs for the development preview on GitHub Pages."""
from pathlib import Path
import html
import re
import sys

SITE = Path(sys.argv[1])
ROUTES = ("competenze", "progetti", "crm", "risultati", "recensioni")
PAGES = {
    "index.html": "./",
    "panoramica.html": "./",
    **{name + ".html": name + "/" for name in ROUTES},
    "crm-suite.html": "crm/",
    "skills.html": "competenze/",
}
ATTR = re.compile(r'''(?P<key>\b(?:href|src|poster|data-image|data-video-src|data-video-poster|data-src|data-poster)\s*=\s*)(?P<quote>["'])(?P<url>.*?)(?P=quote)''', re.I)

def clean_link(url):
    match = re.match(r"^(?:\./)?([^/?#]+\.html)(?=[?#]|$)", url)
    if not match or match.group(1) not in PAGES:
        return url
    return PAGES[match.group(1)] + url[match.end():]

def relative_to_route(url):
    if not url or url.startswith(("#", "/", "?", "data:", "mailto:", "tel:", "javascript:")) or re.match(r"^[a-z][a-z0-9+.-]*:", url, re.I):
        return url
    return "../" + (url[2:] if url.startswith("./") else url)

def rewrite(document, nested=False):
    def replace(match):
        url = match.group("url")
        if match.group("key").strip().lower().startswith("href"):
            url = clean_link(url)
        if nested:
            url = relative_to_route(url)
        return match.group("key") + match.group("quote") + url + match.group("quote")
    return ATTR.sub(replace, document)

def redirect(route):
    # Preserve query parameters and fragments on old bookmarks.
    safe = html.escape(route, quote=True)
    return f'''<!doctype html>
<html lang="it"><head><meta charset="utf-8"><title>Pagina spostata</title>
<script>const url = new URL("{safe}", location.href); url.search = location.search; url.hash = location.hash; location.replace(url.href);</script>
<meta http-equiv="refresh" content="0; url={safe}"></head>
<body><p><a href="{safe}">Apri la pagina</a></p></body></html>
'''

sources = {path.name: path.read_text(encoding="utf-8") for path in SITE.glob("*.html")}
for name in ROUTES:
    source = name + ".html"
    if source not in sources:
        raise SystemExit(f"Pagina mancante: {source}")
    folder = SITE / name
    folder.mkdir(exist_ok=True)
    (folder / "index.html").write_text(rewrite(sources[source], nested=True), encoding="utf-8")
    (SITE / source).write_text(redirect(name + "/"), encoding="utf-8")

# Panoramica is the home page.
(SITE / "panoramica.html").write_text(redirect("./"), encoding="utf-8")
(SITE / "panoramica").mkdir(exist_ok=True)
(SITE / "panoramica" / "index.html").write_text(redirect("../"), encoding="utf-8")

(SITE / "skills.html").write_text(redirect("competenze/"), encoding="utf-8")
(SITE / "skills").mkdir(exist_ok=True)
(SITE / "skills" / "index.html").write_text(redirect("../competenze/"), encoding="utf-8")

if "index.html" not in sources:
    raise SystemExit("Pagina iniziale mancante")
home = rewrite(sources["index.html"])
# Canonicalize visits to index.html without reloading the home page.
canonical = '''<script>
if (/\\/index\\.html$/i.test(location.pathname)) {
  const home = new URL("./", location.href);
  home.search = location.search;
  home.hash = location.hash;
  history.replaceState(history.state, "", home.href);
}
</script>
'''
home = home.replace("</head>", canonical + "</head>", 1)
(SITE / "index.html").write_text(home, encoding="utf-8")
if "crm-suite.html" in sources:
    legacy = sources["crm-suite.html"].replace("crm.html", "crm/")
    (SITE / "crm-suite.html").write_text(rewrite(legacy), encoding="utf-8")
