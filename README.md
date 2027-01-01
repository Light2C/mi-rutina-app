# Mi Rutina · PWA

Recomposición corporal + VO2max · 3 días de gimnasio + 1 de running.
Vanilla JS, sin dependencias ni build. Funciona offline tras la primera carga.

## Probar en local
```bash
python3 -m http.server 8080   # abre http://localhost:8080
```

## Instalar en el iPhone
1. Sube la carpeta a un hosting con **HTTPS** (GitHub Pages, Netlify Drop, Cloudflare Pages…).
   El Service Worker necesita HTTPS; no funciona abriendo el archivo directamente.
2. Ábrela en **Safari** → botón Compartir → **Añadir a pantalla de inicio**.
3. Se abre a pantalla completa, sin barras de Safari, y funciona sin conexión.

## Datos
- Todo se guarda en `localStorage` del dispositivo (clave `mirutina.v1`).
- **Exporta una copia JSON** de vez en cuando (botón del reloj, arriba a la derecha): iOS puede
  borrar los datos de una web que lleva semanas sin abrirse.

## Actualizar la app
Tras cambiar archivos, sube `CACHE_VERSION` en `sw.js` para que los iPhones descarguen la nueva versión.

## Archivos
- `data.js` — el programa: ejercicios, variantes, calentamientos, sesiones de running, finishers y fondos. Edítalo para personalizar.
- `app.js` — lógica (registro, PRs, temporizadores, generador de WODs, backup).
- `styles.css` — estética glassmorphism.
- `sw.js`, `manifest.json`, `icons/` — PWA.
