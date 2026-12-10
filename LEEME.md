# Estética Mímate by Juani Serrano · web con reservas (diciembre de 2026)

## Qué hay
- `index.html`: la página.
- `assets/estilo.css`: el diseño negro y dorado.
- `assets/app.mjs`: reservas de las clientas y panel de Juani.
- `assets/nucleo.mjs`: reglas de las reservas (huecos libres, horario, servicios iniciales).
- `_worker.js`: el pequeño servidor que guarda las citas en Cloudflare. No hace falta tocarlo.
- `assets/instagram/`: fotos de la galería (1.webp ... 6.webp). Si falta alguna, se ve un recuadro dorado.
- Iconos, `compartir.jpg`, `robots.txt`, `sitemap.xml`.

## Cómo funciona
- La clienta elige servicio > día > hora > nombre y teléfono. La cita entra como «por confirmar»
  (o confirmada directamente, si Juani lo activa en Horario > Ajustes de reserva).
- Una hora reservada deja de ofrecerse a las demás. Se tiene en cuenta la duración de cada servicio.
- Juani entra en su panel con el enlace «Acceso Juani» al final de la web (o `tuweb.com/#panel`) y su código.
  En el panel: ver/confirmar/cancelar citas, escribir a la clienta por WhatsApp con el mensaje hecho,
  apuntar citas que le piden por teléfono, cambiar horario, cerrar días (vacaciones),
  cambiar servicios, precios y duraciones (se actualiza también la carta de precios) y cambiar el código.

## Subir a Cloudflare (una sola vez, unos 10 minutos)
1. dash.cloudflare.com > Storage & Databases > **KV** > Create namespace. Nombre: `mimate-citas`.
2. Workers & Pages > Create > **Pages** > Upload assets. Nombre del proyecto: `mimate`.
   Arrastra el CONTENIDO de esta carpeta (index.html, _worker.js, assets/...), no la carpeta entera. Deploy.
3. En el proyecto: Settings > **Bindings** > Add > KV namespace.
   Variable name: `CITAS` (en mayúsculas, exacto). Namespace: `mimate-citas`.
4. Settings > **Variables and Secrets** > Add > tipo Secret. Nombre: `ADMIN_CODE`. Valor: el código de Juani.
5. Vuelve a subir los archivos (Create deployment) para que se apliquen los pasos 3 y 4.
6. Custom domains > añade el dominio de la estética.
Con Wrangler, desde esta carpeta: `npx wrangler pages deploy . --project-name=mimate` (los pasos 1, 3 y 4 igual).

Juani puede cambiar el código desde el panel (pestaña Código). Si lo olvida, borra la clave `codigo`
del espacio KV `mimate-citas` y volverá a valer el de ADMIN_CODE.

## Dominio
Preparado para `esteticamimate.com`. Si es otro, búscalo en index.html, robots.txt y sitemap.xml y cámbialo.

## Vista previa sin servidor
Si abres la web sin Cloudflare detrás, funciona en «modo demostración»: las citas se guardan solo en ese
navegador y el código del panel es 1234. En Cloudflare se usa el servidor real y el código de ADMIN_CODE.
