#!/usr/bin/env python3
"""Baut aus site/ das fertige Live-Paket für den IONOS-Webspace von gartenwelt-moser.de.

Entfernt alles, was nur zum Entwurf gehört (blauer Balken, Anmerkungen, noindex, Entwurfsadresse),
und ergänzt robots.txt, sitemap.xml, 404.html und .htaccess (HTTPS, alte Adressen weiterleiten).
Bricht ab, solange auf den Rechtsseiten noch der Hinweis „Entwurf: … noch geprüft“ steht.
Aufruf: python3 livegang/moser-paket.py ZIELORDNER
"""
import pathlib, re, shutil, sys

QUELLE = pathlib.Path(__file__).resolve().parent.parent / "site"
ZIEL = pathlib.Path(sys.argv[1])
URL = "https://www.gartenwelt-moser.de/"
if ZIEL.exists():
    sys.exit(f"{ZIEL} gibt es schon, bitte einen neuen Ordner angeben.")
for datei in ("impressum.html", "datenschutz.html"):
    if "entwurf-hinweis" in (QUELLE / datei).read_text(encoding="utf-8"):
        sys.exit(f"Abbruch: {datei} ist noch nicht geprüft. Nach der Prüfung den Hinweis „entwurf-hinweis“ dort löschen.")
shutil.copytree(QUELLE, ZIEL)

for datei in ("index.html", "arbeiten.html", "impressum.html", "datenschutz.html"):
    p = ZIEL / datei
    s = p.read_text(encoding="utf-8")
    s = re.sub(r'<!-- Nur im Entwurf.*?-->\n(?=<aside)', '', s, flags=re.S)
    s = re.sub(r'<aside class="sw-tool.*?</aside>\n', '', s, flags=re.S)
    s = re.sub(r'<!-- Nur im Entwurf.*?-->\n<form name="anmerkung".*?</form>\n', '', s, flags=re.S)
    s = s.replace('<script src="/entwurf/anmerken.js" defer></script>\n', '')
    s = re.sub(r'  <!-- Entwurfsadresse.*?-->\n', '', s)
    if datei in ("index.html", "arbeiten.html"):
        s = s.replace('  <meta name="robots" content="noindex, nofollow">\n', '')
    else:
        s = s.replace('content="noindex, nofollow"', 'content="noindex, follow"')
    s = s.replace("https://seitz-webdesign.de/entwurf/moser/", URL).replace('"https://gartenwelt-moser.de/"', f'"{URL}"')
    for rest in ("PLATZHALTER", "entwurf/", "sw-banner", "nofollow", "netlify", "entwurf-hinweis"):
        if rest in s:
            sys.exit(f"Abbruch: in {datei} steht noch „{rest}“.")
    p.write_text(s, encoding="utf-8")

# 404 page: same frame as the legal pages, absolute paths because it can appear at any depth
s = (ZIEL / "impressum.html").read_text(encoding="utf-8")
s = re.sub(r'(<main[^>]*>).*?</main>', r'\1\n  <h1>Diese Seite gibt es nicht</h1>\n  <p>Vielleicht hat sich die Adresse geändert. Auf der <a href="/">Startseite</a> finden Sie alles, oder Sie rufen kurz an: <a href="tel:+4916097743448">0160 977 43 448</a>.</p>\n</main>', s, flags=re.S)
s = s.replace("<title>Impressum", "<title>Seite nicht gefunden").replace('href="./', 'href="/')
s = re.sub(r'(href|src)="(css/|js/|bilder/|favicon|arbeiten|impressum|datenschutz)', r'\1="/\2', s)
(ZIEL / "404.html").write_text(s, encoding="utf-8")

(ZIEL / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {URL}sitemap.xml\n")
(ZIEL / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>{URL}</loc></url>\n  <url><loc>{URL}arbeiten.html</loc></url>\n</urlset>\n')
(ZIEL / ".htaccess").write_text("""ErrorDocument 404 /404.html
DirectoryIndex index.html

<IfModule mod_rewrite.c>
RewriteEngine On
# Immer https und www
RewriteCond %{HTTPS} !=on [OR]
RewriteCond %{HTTP_HOST} !^www\\. [NC]
RewriteRule ^ https://www.gartenwelt-moser.de%{REQUEST_URI} [L,R=301]
# Adressen der alten Seite
RewriteRule ^index\\.php$ / [NC,L,R=301]
RewriteRule ^Leistungen\\.php$ /#leistungen [NC,NE,L,R=301]
RewriteRule ^(Galerie|Slider)\\.php$ /arbeiten.html [NC,QSD,L,R=301]
RewriteRule ^Kontakt\\.php$ /#kontakt [NC,NE,L,R=301]
RewriteRule ^Impressum\\.php$ /impressum.html [NC,L,R=301]
RewriteRule ^Datenschutz\\.php$ /datenschutz.html [NC,L,R=301]
</IfModule>

<IfModule mod_headers.c>
Header set X-Content-Type-Options "nosniff"
Header set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>
""")
print("Fertig:", ZIEL)
