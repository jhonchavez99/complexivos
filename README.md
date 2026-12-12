# Portal Académico Interactivo (5to A a 7mo B EGB)

Portal minimalista y didáctico para padres de familia y estudiantes, publicado en GitHub Pages (`https://jhonchavez99.github.io/complexivos/`) y conectado de forma segura a **Notion** como base de datos.

> **Respaldo:** La versión anterior del sitio de Exámenes Complexivos se conserva intacta en la rama `backup-complexivos-2026`.

---

## Secciones incluidas

- **Inicio (Mi Curso):** Selector rápido de curso (`5to A` a `7mo B`), **Canción del mes interactiva** (ejemplo activo: *Snowman* de Sia con link a YouTube y clic palabra por palabra para ver significado, audio y ejemplo), **Tongue Twister** con audio normal y lento, **Temas de clase**, **Avisos** e **Información y contacto**.
- **Spelling Bee (Maslow):** Entrenador interactivo de deletreo y pronunciación vacío por defecto, que se activa automáticamente en cuanto agregues palabras en tu base de Notion `Spelling Bee — Maslow`.
- **Flyers A1:** Estructura oficial del examen internacional, vocabulario interactivo con audio, mini quiz didáctico y galería de simulacros/guías desde Notion.
- **Science & Social:** Unidades curriculares y tarjetas de enlaces didácticos (Wordwall, Genially, videos, PDFs, Google Drive) editables desde Notion.
- **Recursos:** Biblioteca de material imprimible filtrable por curso y materia con botones de descarga e impresión directa.
- **Coordinator:** Panel protegido con passcode (`12345678`) con seguimiento de planificación por curso, revisión de canción del mes, trabalenguas y lista Spelling Bee Maslow.

---

## Cómo activar la sincronización automática con Notion (solo 1 vez)

1. Crea una integración interna (solo lectura) en [notion.so/profile/integrations](https://www.notion.so/profile/integrations) y copia tu `NOTION_TOKEN` (`ntn_...`).
2. En Notion, abre **`Portal para Padres (Base de Datos Web)`** → `⋯` → **Conexiones** → conecta tu integración *(esto da acceso a Avisos, Recursos y Material Didáctico, Spelling Bee — Maslow, Rutina del Mes e Información y Contacto)*. Opcionalmente conéctala también a `Planificación y Progreso de Clases`.
   - **Privacidad:** Nunca conectes tu integración al *Panel de Trabajo Docente (Uso Privado)* ni a las 6 bases privadas de estudiantes.
3. En GitHub → **Settings → Secrets and variables → Actions** → crea el secret `NOTION_TOKEN` con tu clave.
4. La sincronización corre sola cada **6 horas**, o en 1 minuto haciendo clic en **Actions → Sincronizar Notion y Actualizar Web → Run workflow**.
