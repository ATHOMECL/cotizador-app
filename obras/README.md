# At home Obras

Control de obras en ejecución: compras con respaldo, avance con fotos, hitos, cobros y utilidad.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/ATHOMECL/cotizador-app/tree/main/obras)

- `src/index.js`: servidor. Aquí se decide quién ve qué. El encargado de compras nunca recibe ventas, clientes, hitos, presupuesto ni utilidad.
- `public/`: la app. Se instala desde el navegador y funciona sin señal.
- `migrations/`: base de datos.

La clave maestra no está aquí: solo su huella, en `wrangler.jsonc`. Los datos de las obras viven en la cuenta de Cloudflare del dueño, nunca en este repositorio.
