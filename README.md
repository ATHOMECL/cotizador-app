# cotizador-app

Actualizaciones de la app At home Cotizador (`cl.athome.cotizador2`).

- `app/version.json`: versión publicada, firmada. `app/f/`: sus archivos.
- `precios.json`: precios vigentes, cifrados con la clave del equipo y firmados.
- `tools/`: herramientas para publicar.

## Publicar

Las llaves están en `Firma-app-At-home.zip`, que guarda el dueño. **Nunca se suben aquí**, ni tampoco costos, utilidad o datos de clientes.

```
export LLAVES=/carpeta/con/llaves
# precios: archivo {tipo:"precios-at-home", v:1, precios:config/precios, uf:config/uf} del cotizador
node tools/publicar.mjs precios precios.json
# app: index.html del cotizador, más cubicador.js, fotos.js, jspdf.js y nacl.js en una carpeta
python3 tools/arma.py cotizador.html carpeta/index.html "$(node tools/publicar.mjs publica)"
node tools/publicar.mjs codigo 211 "2.1.1" carpeta
git add -A && git commit -m "..." && git push
```

El número de versión siempre sube. Solo hace falta un .apk nuevo si cambia algo propio del teléfono: `tools/paquete.mjs` arma sus archivos y se firma con la misma llave, con un `versionCode` mayor.
