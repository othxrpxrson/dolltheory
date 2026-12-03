"""Marca en productos.json las prendas VENDIDAS o SEPARADAS según Instagram.

Regla: si la PRIMERA línea de la descripción del post dice VENDIDO o SEPARADO
(mayúsculas o minúsculas, con o sin emojis), la prenda se oculta del catálogo.
Si se borra esa palabra, la prenda vuelve a aparecer.

Cada post se reconoce porque su descripción contiene el nombre de la prenda
(el mismo de productos.json, p. ej. "Corset lila con cordones").

Uso:
  python sync_instagram.py                 -> lee Instagram (API oficial, token en IG_TOKEN o en .ig-token)
  python sync_instagram.py --prueba x.json -> usa una lista de descripciones de prueba: [{"caption": "..."}]
"""
import json, os, re, sys, unicodedata, urllib.request, urllib.parse
from pathlib import Path

AQUI = Path(__file__).parent
API = "https://graph.instagram.com/v21.0"


def norm(t):
    t = unicodedata.normalize("NFKD", t or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", " ", t).strip()


def estado_de(caption):
    primera = next((l for l in (caption or "").splitlines() if l.strip()), "")
    p = norm(primera)
    if re.search(r"\bvendid[oa]s?\b", p): return "vendido"
    if re.search(r"\bseparad[oa]s?\b", p): return "separado"
    return "disponible"


def token():
    f = AQUI / ".ig-token"
    t = os.environ.get("IG_TOKEN") or (f.read_text().strip() if f.exists() else "")
    if not t: sys.exit("Falta el token: pon IG_TOKEN o crea el archivo .ig-token (ver LEEME.md)")
    return t


def posts_instagram():
    url = f"{API}/me/media?" + urllib.parse.urlencode({"fields": "caption,permalink,timestamp", "limit": 100, "access_token": token()})
    while url:
        with urllib.request.urlopen(url, timeout=30) as r: d = json.load(r)
        yield from d.get("data", [])
        url = d.get("paging", {}).get("next")


def main():
    posts = json.load(open(sys.argv[2], encoding="utf-8")) if "--prueba" in sys.argv else list(posts_instagram())
    ruta = AQUI / "productos.json"
    datos = json.load(open(ruta, encoding="utf-8"))
    cambios = []
    for p in datos["productos"]:
        nombre = norm(p["nombre"])
        # el post más reciente que menciona la prenda (la API los da del más nuevo al más viejo)
        post = next((x for x in posts if nombre and nombre in norm(x.get("caption"))), None)
        if not post: continue
        nuevo = estado_de(post.get("caption"))
        if post.get("permalink"): p["post"] = post["permalink"]
        if p.get("estado", "disponible") != nuevo:
            cambios.append(f'{p["id"]} {p["nombre"]}: {p.get("estado", "disponible")} -> {nuevo}')
        p["estado"] = nuevo
    json.dump(datos, open(ruta, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("\n".join(cambios) or "Sin cambios")


if __name__ == "__main__":
    main()
