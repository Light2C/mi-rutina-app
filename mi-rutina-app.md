# Mi Rutina · Registro del proyecto

Historial de cómo se creó esta app y cómo seguir actualizándola.
Última actualización: 2027-01-01.

- **App publicada:** https://light2c.github.io/mi-rutina-app/
- **Repositorio:** https://github.com/Light2C/mi-rutina-app (público, rama `main`, GitHub Pages desde `/`)
- **Carpeta local:** `/home/fserra/mi-rutina-app`

---

## 1. Petición original

> Actúa como un entrenador personal experto en fisiología del ejercicio, hipertrofia y acondicionamiento metabólico, y como desarrollador web front-end senior. Crea en este directorio una aplicación web PWA (Progressive Web App) completa, funcional y lista para producción (puedes usar un único index.html autocontenido con Tailwind CSS vía CDN, o Vite + React/Vanilla JS, siempre que incluya manifest.json y un Service Worker básico para funcionar offline en iPhone).
>
> **1. Perfil y Estructura del Entrenamiento**
> - Objetivos: Recomposición corporal (ganar masa muscular + perder grasa) y mejora del VO2 max.
> - Nivel: Intermedio / Avanzado.
> - Contexto previo: Vengo de hacer el método 3/7 para hipertrofia (puedes incluir este protocolo o variantes de sobrecarga progresiva eficiente).
> - Distribución semanal (4 días):
>   - 3 días de Gimnasio (45-50 min máx.): Gimnasio completo con zona funcional. Sin lesiones.
>   - 1 día de Running: Enfocado específicamente a mejorar el VO2 max (ej. intervalos de alta intensidad, Norwegian 4x4, fartlek o series) con sus tiempos y ritmos/esfuerzo percibido (RPE).
> - Estructura obligatoria de cada sesión de gimnasio:
>   1. Calentamiento (10 min exactos): Rutina dinámica de movilidad articular y activación funcional adaptada a los músculos de ese día, con cronómetro o checklist rápido.
>   2. Bloque Principal (30-35 min): Ejercicios de fuerza/hipertrofia con opciones de variantes intercambiables con un clic (para no depender siempre de las mismas máquinas).
>   3. Botón "Finisher CrossFit / Conditioning (Máx. 20 min)": Un botón interactivo que randomiza al instante un WOD/circuito metabólico corto (EMOM, AMRAP, Tabata o For Time) usando material de zona funcional (kettlebells, remo, assault bike, cajón, mancuernas, peso corporal) para los días que quiera apretar el cardio.
>
> **2. Diseño UI/UX (Mobile-First & Glassmorphism)**
> - Estética Cristal (Glassmorphism): Tarjetas translúcidas con desenfoque de fondo (backdrop-filter: blur(16px)), bordes sutiles semitransparentes (border-white/20), sombras suaves y tipografía muy legible de alto contraste.
> - Fondos dinámicos: Un sistema que cargue o rote entre 10 imágenes de fondo variadas (estética fitness oscuro, minimalista, arquitectura de gimnasio o paisajes atmosféricos usando URLs estables de Unsplash o gradientes artísticos de respaldo si no hay red) con un botón discreto para cambiar de fondo cuando quiera y una capa oscura encima para garantizar que los números se lean perfecto.
> - Sencilla y funcional: Botones grandes diseñados para usarse con el pulgar entre series, sin menús complejos.
>
> **3. Funcionalidades Técnicas (Persistencia en iPhone)**
> - Historial de pesos y marcas: Guarda todo automáticamente en localStorage. Al abrir cualquier ejercicio, debe mostrar claramente qué peso y repeticiones hice en la última sesión y mi récord personal (PR).
> - Registro rápido: Inputs numéricos limpios para kg y reps + check de serie completada + temporizador de descanso integrado (con presets de 45s, 60s, 90s y 120s).
> - Exportar / Importar JSON: Una opción sencilla para descargar una copia de seguridad de mi historial o restaurarla, vital para Safari en iOS.
> - Compatibilidad iOS: Añade las etiquetas meta apple-mobile-web-app-capable, apple-mobile-web-app-status-bar-style e icono para que al añadirla a la pantalla de inicio del iPhone se abra a pantalla completa sin barras de Safari.

---

## 2. Qué se construyó

**Decisión técnica:** JavaScript puro con CSS propio, **sin Tailwind ni CDNs**, para que el Service Worker pueda guardar toda la app y funcione 100 % sin conexión en el iPhone.

### Archivos
| Archivo | Contenido |
|---|---|
| `index.html` | Estructura, metaetiquetas iOS (`apple-mobile-web-app-capable`, `status-bar-style: black-translucent`, `apple-touch-icon`), manifest |
| `data.js` | **El programa**: días, ejercicios, variantes, calentamientos, sesiones de running, movimientos de finisher y los 10 fondos. Es el archivo a editar para personalizar |
| `app.js` | Lógica: registro de series, PRs, sugerencias de progresión, temporizadores, generador de WODs, running/VDOT, historial y backup |
| `styles.css` | Estética glassmorphism |
| `sw.js` | Service Worker: precarga de la app + caché de fondos de Unsplash |
| `manifest.json`, `icons/` | PWA (iconos 180, 192, 512 y maskable) |
| `.nojekyll` | Para que GitHub Pages sirva los archivos tal cual |
| `README.md` | Instrucciones breves |

### Programa
| Día | Enfoque | Estructura |
|---|---|---|
| **1** | Pierna (cuádriceps) + Empuje | Sentadilla 4×5-7 → Press banca 3×6-8 → superserie Búlgara + Press militar → Extensión de cuádriceps **3/7** |
| **2** | Tirón + Cadena posterior | Peso muerto rumano 4×6-8 → Dominadas 3×6-8 → superserie Remo + Curl femoral → Curl bíceps **3/7** |
| **3** | Full body (torso y glúteo) | Press inclinado 4×6-8 → Hip thrust 3×8-10 → Remo 3×8-10 → superserie Laterales + Face pull → Tríceps **3/7** |
| **Run** | VO2max | Rota cada semana: Noruego 4×4 → Billat 30/30 → 5×3′ Daniels → Fartlek piramidal 1-2-3-4-3-2-1 |

- Orden semanal recomendado: Día 1 · Día 2 · Running · Día 3.
- Calentamiento de 10:00 exactos por día, guiado con temporizador y checklist.
- Cada ejercicio tiene 4-5 variantes intercambiables con el botón ⇄; cada variante guarda su propio historial.
- **Doble progresión:** al completar todas las series en el tope del rango, la app sugiere +2,5 kg (tren superior) o +5 kg (tren inferior) y lo precarga en el campo.
- **Método 3/7:** 2 bloques de 3-4-5-6-7 reps, 15 s entre mini-series y 2:30 entre bloques (los descansos arrancan solos).

### Funciones
- Última sesión y PR (con e1RM por Epley) visibles en cada ejercicio; aviso y sonido al batir un PR.
- Tocar ✓ con los campos vacíos guarda los valores sugeridos (registro casi sin teclear).
- Barra de descanso con 45s, 60s, 90s, 2m, 2:30, 3m, +15s y saltar; pitidos en los últimos 3 s.
- Finisher aleatorio: EMOM, AMRAP, Tabata o For Time (21-15-9 o por rondas), máx. 20 min, con temporizador a pantalla completa y campo de resultado.
- Running guiado con RPE y % FCmáx; con tu tiempo de 5K calcula VO2max estimado (VDOT de Daniels) y ritmos E/T/I/R, y guarda su evolución.
- Todo se guarda en `localStorage` (clave `mirutina.v1`). Exportar/importar JSON (en iPhone, exportar abre Compartir → Guardar en Archivos).
- 10 fondos de Unsplash con degradado de respaldo sin conexión; botón para cambiar de fondo.

### Verificación
- Test automático en Chrome sin interfaz: 28 comprobaciones, 26 pasan; las 2 restantes eran expectativas erróneas del test, no fallos de la app.
- Corregidos tras revisar capturas: botón "volver" visible en inicio, título cortado, cabecera sin fondo al hacer scroll, capa oscura demasiado opaca.
- Probada en iPhone real (v1.0.1, 2027-01-01): fondos y efecto cristal se ven correctamente.

### Limitaciones conocidas de iOS
- Los temporizadores no suenan con la app en segundo plano o la pantalla bloqueada (al volver marcan bien el tiempo).
- El iPhone no vibra desde una web.
- iOS puede borrar los datos de una web que lleva semanas sin abrirse → exportar copia JSON de vez en cuando.

---

## 3. Publicación en GitHub Pages

1. Se instaló el CLI de GitHub en `~/.local/bin/gh` (no está en el PATH; usar la ruta completa o añadirla).
2. Inicio de sesión: `~/.local/bin/gh auth login -h github.com -p https -w` (cuenta Light2C).
3. `gh auth setup-git` para que `git push` use esa sesión.
4. Se creó el repo público `mi-rutina-app` y se activó Pages desde `main` en `/`.

Instalar en el iPhone: abrir https://light2c.github.io/mi-rutina-app/ en **Safari** → Compartir → **Añadir a pantalla de inicio**. Abrirla una vez con conexión.

---

## 4. Cambios posteriores

### v1.0.1 · 2027-01-01 · Fondos y efecto cristal
- **Problema:** en el iPhone las imágenes de fondo no se veían y el cristal parecía negro sólido.
- **Causa:** `html` y `body` tenían los dos fondo negro; el de `body` se pintaba encima de las capas de fondo fijas (que tenían `z-index` negativo). El cristal difuminaba ese negro.
- **Solución:** fondo solo en `html`, `body` transparente, capas de fondo con `z-index` 0-2 y el contenido (`.app`) por encima con `z-index: 3`. `CACHE_VERSION` → `v1.0.1`.

---

## 5. Cómo actualizar la app

```bash
cd /home/fserra/mi-rutina-app
# 1. Edita los archivos (normalmente data.js para cambiar ejercicios)
# 2. Sube la versión de caché en sw.js, p. ej. v1.0.0 → v1.0.1
#    const CACHE_VERSION = 'v1.0.1';
# 3. Publica:
git add -A && git commit -m "Describe el cambio" && git push
```

GitHub Pages se actualiza en menos de un minuto. El iPhone carga la versión nueva al abrir la app con conexión (puede tardar una segunda apertura).

Si `git push` pide credenciales (la sesión caducó):
```bash
~/.local/bin/gh auth login -h github.com -p https -w
~/.local/bin/gh auth setup-git
```

### Probar en local antes de subir
```bash
python3 -m http.server 8080   # abre http://localhost:8080
```

### Para retomar con Claude Code
Abre Claude Code en `/home/fserra/mi-rutina-app` y pídele que lea `mi-rutina-app.md` antes de hacer cambios.
