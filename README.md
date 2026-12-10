# Portal Académico para Padres (5to A a 7mo B EGB)

Sitio web minimalista para padres de familia y estudiantes conectado de forma segura a **Notion** como base de datos, con pestaña dedicada de **Recursos Imprimibles** y acceso directo a la plataforma de práctica de **Spelling Bee** (`https://jhonchavez99.github.io/`).

> **Respaldo:** La versión anterior del sitio de Exámenes Complexivos se conserva intacta en la rama `backup-complexivos-2026`.

---

## 1. Cómo activar la conexión automática con Notion (solo 1 vez)

### Paso A — Crear tu token en Notion
1. Entra a [https://www.notion.so/profile/integrations](https://www.notion.so/profile/integrations) y haz clic en **New integration**.
2. Ponle un nombre (ej. `Portal Padres Web`), elige tu workspace, deja permisos de **Read content** únicamente y guarda.
3. Copia el **Internal Integration Secret** (`ntn_...`).

### Paso B — Conectar solo las páginas públicas en Notion
1. Abre en tu Notion la página **`Portal para Padres (Base de Datos Web)`**.
2. Haz clic en el menú `⋯` (arriba a la derecha) → **Connections / Conexiones** → selecciona `Portal Padres Web`.
   - Con esto conectas automáticamente *Avisos para Padres*, *Recursos Imprimibles* e *Información y Contacto*.
3. *(Opcional)* Repite el mismo paso en `Planificación y Progreso de Clases` y `Rutina Mensual: Song (YouTube + Letra) y Tongue Twister` si deseas sincronizar también el avance de temas y la canción del mes.
4. **Privacidad garantizada:** Nunca conectes la integración a tu *Panel de Trabajo Docente (Uso Privado)* ni a las 6 bases de datos de estudiantes.

### Paso C — Pegar el token en GitHub y activar Pages por Actions
1. En tu repositorio [`jhonchavez99/complexivos`](https://github.com/jhonchavez99/complexivos), ve a **Settings → Secrets and variables → Actions → New repository secret**.
2. Crea un secret con:
   - **Name:** `NOTION_TOKEN`
   - **Secret:** pega tu clave `ntn_...` de Notion.
3. Ve a **Settings → Pages → Build and deployment → Source** y selecciona **GitHub Actions**.

---

## 2. Cómo subir nuevos avisos o material imprimible desde Notion

1. Abre **`Portal para Padres (Base de Datos Web)`** en Notion.
2. En **`Recursos Imprimibles`**:
   - Escribe el **Título** y una **Descripción** corta.
   - Selecciona el **Curso** (`Todos`, `5to A`, `5to B`, `6to A`, `6to B`, `7mo A`, `7mo B`) y la **Materia**.
   - Sube el PDF directamente en **Archivo** (se cacheará automáticamente en GitHub Pages para que nunca caduque) **o** pega un enlace de Google Drive en **Enlace**.
   - Marca la casilla **Publicado**.
3. La web se actualiza sola cada **6 horas**. Si quieres que aparezca en 1 minuto: ve a tu repositorio en GitHub → pestaña **Actions** → **Sincronizar Notion y Publicar en GitHub Pages** → **Run workflow**.

---

## 3. Comandos locales

```bash
npm install
npm run dev      # Servidor local de desarrollo
npm run sync     # Sincroniza desde Notion (requiere NOTION_TOKEN en el entorno)
npm run build    # Compila para producción (dist/)
```
