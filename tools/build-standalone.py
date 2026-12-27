#!/usr/bin/env python3
"""Fold index.html and everything it needs into one file.

    python3 tools/build-standalone.py

Writes portfolio-standalone.html: the stylesheet, the JavaScript, both fonts,
every photograph and every figure embedded as data URIs, so the file opens on
any machine with nothing beside it. Useful for sending the site to someone, for
an offline copy, or for an archive that will still render years from now.

The output is deliberately not committed. It is a 4 MB duplicate of files the
repository already holds, and GitHub Pages would publish it.

Links to academic-cv.html, services.html and thesis/ stay relative, so those
still need the site folder.
"""
import base64, json, pathlib, re, sys

R = pathlib.Path(__file__).resolve().parent.parent
MIME = {".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2",
        ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg"}

def data_uri(p: pathlib.Path) -> str:
    return f"data:{MIME[p.suffix.lower()]};base64," + base64.b64encode(p.read_bytes()).decode()

def main() -> int:
    html = (R / "index.html").read_text()

    css = (R / "assets/site/site.css").read_text()
    for ref in set(re.findall(r"url\((fonts/[^)]+)\)", css)):
        css = css.replace(f"url({ref})", f"url({data_uri(R / 'assets/site' / ref)})")

    js = (R / "assets/site/site.js").read_text()
    js = js.replace(
        "await import('./atlas3d.js')",
        "await import(URL.createObjectURL(new Blob([window.__ATLAS3D__],"
        "{type:'text/javascript'})))")

    html = html.replace('<link rel="stylesheet" href="assets/site/site.css">',
                        "<style>\n" + css + "\n</style>")
    html = re.sub(r'<script[^>]*src="assets/site/site\.js"[^>]*></script>',
                  '<script type="module">\n' + js + "\n</script>", html)
    html = html.replace("</head>", "<script>window.__ATLAS3D__="
                        + json.dumps((R / "assets/site/atlas3d.js").read_text())
                        + ";</script>\n</head>")

    missing = []
    for ref in sorted(set(re.findall(r'(?:src|href)="(assets/[^"]+)"', html))):
        p = R / ref
        if p.exists():
            html = html.replace(f'"{ref}"', f'"{data_uri(p)}"')
        else:
            missing.append(ref)
    if missing:
        print("missing, left as a relative link:", *missing, sep="\n  ", file=sys.stderr)

    out = R / "portfolio-standalone.html"
    out.write_text(html)
    print(f"{out.name}  {out.stat().st_size / 1e6:.2f} MB")
    return 1 if missing else 0

if __name__ == "__main__":
    raise SystemExit(main())
