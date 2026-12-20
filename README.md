# LiliNails
En Vercel, importa el repositorio como proyecto Vite. Usa npm run build y la carpeta dist. Para probar en local con Node 22.12 o posterior, ejecuta npm ci y npm run dev.

El sitio usa la agenda de producción de LiliNails mediante /api. Mantén el sitio original activo. Las reservas y cambios hechos desde la vista previa también afectan a la agenda real. Este repositorio solo contiene la interfaz y la configuración de conexión.

La interfaz usa la API publicada en Sites. agenda.worker.ts y whatsapp.ts documentan el código del servidor y no se empaquetan en el navegador. Para adaptar el servidor se necesitan Cloudflare D1 (DB, tabla agenda con slot TEXT PRIMARY KEY y data TEXT NOT NULL) y ADMIN_KEY_SHA256 como secreto del servidor. No guardar claves en Git. La URL canónica y el sitemap apuntan al sitio original.
