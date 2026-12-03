# Catálogo Doll Theory

- Prendas: edita `productos.json` (nombre, precio, talla, tipo, foto). `"disponible": false` la oculta a mano.
- Fotos sin fondo: `img/sinfondo/NN.webp`. Logo: `img/logo-recorte.webp` + `img/logo-mascara.png` (zonas rosas que reciben el degradado).

## Vendido / separado desde Instagram
Escribe **VENDIDO** o **SEPARADO** en la primera línea de la descripción del post. Al quitarlo, la prenda vuelve.
`sync_instagram.py` lee las descripciones con la API oficial de Instagram y marca `estado` en `productos.json`;
la página oculta lo VENDIDO y muestra lo SEPARADO con un sello «Separado». Reconoce cada post porque la descripción contiene el nombre de la prenda.

Necesita un token de la **API de Instagram con inicio de sesión de Instagram** (cuenta profesional + app en developers.facebook.com,
permiso `instagram_business_basic`). El token dura 60 días: renovarlo y actualizar el secreto `IG_TOKEN`.
- En el PC: guarda el token en `.ig-token` (no se sube) y ejecuta `python sync_instagram.py`.
- En GitHub Pages: secreto `IG_TOKEN` en el repo; `.github/workflows/sincronizar.yml` lo ejecuta cada 2 horas solo.
