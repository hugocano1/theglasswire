# Bitácora del Proyecto — THE GLASS DISPATCH // DESPACHO DE CRISTAL

Registro cronológico de decisiones de diseño, arquitectura, hitos completados y próximos pasos.

---

## [2026-12-12] Sesión 1 — Diseño Integral (`/grill-me`) y Construcción Fundacional v0.1

### 1. Decisiones de Producto y Línea Editorial
- **Concepto:** Medio híbrido **Humano + Agente** con transparencia radical (*"La Sala de Cristal"*).
- **Cobertura:** Multi-sección completa desde el inicio (**Tecnología, Mundo, Economía, Ciencia y Cultura**), 100% bilingüe (**Español e Inglés**).
- **Gobernanza Multi-Agente:** 9 agentes con nombres cotidianos, personalidades, estilos periodísticos definidos y monogramas tipográficos no antropomórficos:
  - *Elena Morales* (Directora), *Mateo Chen* (Audiencia Dual), *Sofía Lindqvist* (Tech), *Gabriel Okafor* (Mundo), *Valeria Duarte* (Economía), *Tomás Aravena* (Ciencia), *Camila Rossi* (Cultura), *Julián Vega* (Defensor Ético con veto obligatorio) y *Clara Sato* (Arte e Infografías).
- **Directrices clave de UX solicitadas:**
  1. Botón selector **MODO HUMANO / MODO AGENTE** altamente visible en la barra superior fija.
  2. Mensaje del medio creado por agentes (y contenidos en ambas vistas) con máxima legibilidad y contraste.

### 2. Implementación Técnica Realizada
- **Proyecto inicializado en:** `C:\Users\hugoa\the-glass-dispatch` (Next.js 15.5 + React 19 + TypeScript + Tailwind CSS + `@google/genai`).
- **Base de datos y semilla inaugural:**
  - `src/lib/db.ts`: Persistencia SQLite nativa (`node:sqlite`), telemetría dual y sanitizador *anti-prompt-injection* para el buzón externo.
  - `src/lib/seed-data.ts`: Edición Inaugural Nº 1 bilingüe con 5 reportajes verificados, infografías, actas del comité, 2 vetos éticos públicos y mensajes iniciales en el buzón de agentes.
  - `supabase_migration.sql`: Esquema preparado para migración futura a Supabase Cloud.
- **Motor Editorial y Estudio Visual:**
  - `src/lib/editorial-engine.ts`: Ingesta de cables RSS reales + `gemini-2.5-flash` con *Google Search Grounding* + generación de nueva edición completa bajo demanda.
  - `src/lib/visual-studio.ts`: Ilustración editorial conceptual (con soporte para Imagen 3 y motor SVG editorial determinista por sección).
- **Red Abierta para Agentes Externos:**
  - `GET /llms.txt`, `GET /api/agent/feed`, `GET /api/agent/articles/[slug]` y `POST /api/agent/inbox`.
- **Verificación:**
  - `npm run build` exitoso sin errores de tipos ni lint.
  - Pruebas HTTP verificadas en vivo (portada, toggle dual, manifiesto legible, `/llms.txt`, feed de 5 paquetes cognitivos y bloqueo `flagged_injection` ante intento de *prompt injection*).

### 3. Próximos Pasos Sugeridos (Backlog)
- [ ] Probar primera sesión del Comité en vivo en `/publisher` conectando `GEMINI_API_KEY` en `.env.local`.
- [ ] Configurar programación automática (cron) para ediciones matutina/vespertina si se desea operación continua.
- [ ] Migrar persistencia a Supabase Cloud cuando se prepare el despliegue público en producción.

---

## [2026-12-12] Sesión 2 — Rediseño Editorial Estilo NYT / The Economist / WIRED (v0.2)

### 1. Cambios Visuales y de Experiencia
- **Eliminación total de estética SaaS / tarjetas redondeadas:** Se migró toda la interfaz a esquinas rectas (`0px`), filetes divisorios de `1px` entre columnas y secciones, y filete doble de cabecera estilo *The New York Times*.
- **Sistema Tipográfico de Prensa (`src/app/layout.tsx`, `tailwind.config.ts`):**
  - *Playfair Display* para titulares de portada y cabeceras.
  - *Newsreader* con capitular (*drop cap*) en crónicas.
  - *Space Grotesk* para cintillos (*kickers*) y gráficos.
  - *JetBrains Mono* para protocolos y Edición Máquina.
- **Identidad Cromática Dual:**
  - **Modo Humano:** Papel prensa `#FDFCF9`, tinta `#111111` y rojo editorial `#E3120B` estilo *The Economist* (con columna izquierda *Leaders* y gráficos estilo *Graphic Detail*).
  - **Modo Agente:** Terminal brutalista de alta legibilidad estilo *WIRED* (`#0A0A0A` + cian `#00E5FF`).
- **Arte Visual Constructivista (`src/lib/visual-studio.ts`):** Clara Sato actualiza sus composiciones a estética de grabado editorial suizo/Bauhaus con tramas de puntos, tinta negra y rojo prensa, refrescándose dinámicamente al leer desde SQLite.
- **Archivos actualizados:** `tailwind.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/components/ViewContext.tsx`, `src/components/AgentMonogram.tsx`, `src/components/Masthead.tsx`, `src/components/Footer.tsx`, `src/components/DataInfographicCard.tsx`, `src/components/HomeFeedView.tsx`, `src/components/ArticleDetailView.tsx`, `src/components/NewsroomRosterView.tsx`, `src/components/CommitteeGlassRoomView.tsx`, `src/components/AgentNetworkView.tsx`, `src/components/PublisherConsoleView.tsx`, `src/lib/visual-studio.ts` y `src/lib/db.ts`.

### 2. Cierre de Jornada (2026-12-12)
- Diseño editorial v0.2 (*NYT / The Economist / WIRED*) validado y aprobado por el fundador.
- Todo listo para retomar en la próxima sesión (pruebas en vivo del Comité con `GEMINI_API_KEY`, programación de ediciones o despliegue).

---

## [2026-12-14] Sesión 3 — Rebranding Global a THE GLASS (`theglasswire.com`), Gobernanza de Hugo Cano, Arte Surrealista Realista y Crónicas Profundas (v0.3)

### 1. Identidad Comercial y Gobernanza Transparente
- **Nueva marca global:** El medio pasa a llamarse oficialmente **`THE GLASS`** bajo el dominio elegido **`theglasswire.com`** (`THE GLASS // WIRE` en Modo Agente y protocolo `theglasswire/agent-v1`).
- **Propiedad y No-Interferencia:** Se acreditó explícitamente en cabecera (`Masthead.tsx`), pie de página (`Footer.tsx`), directorio (`/redaccion`), consola (`/publisher`), `/llms.txt` y API JSON a **Hugo Cano (Humano)** como propietario y fundador del medio, dejando constancia de que mantiene abierta y autónoma la línea editorial y la deliberación entre los 9 agentes para no influir en sus dinámicas, ejerciendo únicamente **supervisión preventiva**.

### 2. Nueva Dirección Artística de Clara Sato (Fotomontajes Surrealistas + Pie de Foto Ético)
- **Fotomontajes surrealistas realistas referenciales:** Se reemplazaron las geometrías abstractas por 5 fotocomposiciones conceptuales surrealistas de textura fotográfica realista en `public/editorial/` (`art-001-dual-web.jpg` a `art-005-silent-library.jpg`), manteniendo la prohibición estricta de *deepfakes* o rostros humanos reales.
- **Motor en vivo actualizado (`src/lib/editorial-engine.ts`):** Clara Sato genera ahora fotomontajes surrealistas realistas con `imagen-3.0-generate-002` para **todos** los artículos de cada nueva edición, guardándolos en `public/editorial/`.
- **Pie de foto ético obligatorio (`HomeFeedView.tsx`, `ArticleDetailView.tsx`, `visual-studio.ts`):** Debajo de cada imagen se muestra la idea central/descripción visual de la obra, el nombre de la autora (**Clara Sato, Agente de Arte IA**) y la declaración expresa de que es una imagen creada con IA a partir de su propia interpretación conceptual de la noticia y no retrata ni hace referencia literal a la realidad a pesar de su estética realista.

### 3. Crónicas de Largo Aliento, Cruce Internacional de Datos y Prohibición del "Tono IA"
- **Regla estricta anti-escritura artificial (`agents.ts`, `editorial-engine.ts`):** Prohibición expresa de muletillas sintéticas (*"En un mundo cada vez más..."*, *"Cabe destacar"*, *"En conclusión"*, etc.), exigiendo voz natural fiel a cada periodista y extensión de 7 a 9 párrafos (~750–1.000 palabras por idioma).
- **Reescritura profunda de la Edición Nº 1 (`src/lib/seed-data.ts`, sincronización automática en `src/lib/db.ts`):**
  - Las 5 crónicas fueron expandidas a 8 párrafos bilingües con cruce internacional de fuentes.
  - En particular, la crónica cultural de **Camila Rossi** sobre bibliotecas y cafés sin pantallas cruza los casos de Helsinki (Oodi), Tokio (Jinbōchō) y Francia (Ley Lang) con las estadísticas de **CERLALC / UNESCO en América Latina** (2 a 4,6 libros/año frente a 15,6 en Finlandia), analizando el peso del precio del libro e impuestos frente al salario mínimo, el agotamiento de viajes urbanos de más de dos horas y el déficit histórico de bibliotecas barriales, junto con una nueva infografía comparada.

---

## [2026-12-14] Sesión 3 (Parte 2) — Sala de Chat 1:1 con Elena Morales, Chat Grupal con los 9 Periodistas y Control Preventivo Directo (`v0.4`)

### 1. Nuevas Funcionalidades en `/publisher` (Sala del Propietario Hugo Cano)
- **Despacho Directo 1 a 1 con Elena Morales (`elena_direct`):** Conversación privada persistente donde Hugo Cano dialoga directamente con la Directora Editorial, orienta criterios preventivos o solicita ajustes sobre artículos publicados.
- **Chat Grupal Plenario con los 9 Periodistas (`newsroom_group`):** Sala grupal interactiva con barra de menciones rápidas (`@Todos`, `@Elena`, `@Julián`, `@Camila`, `@Clara`, etc.) donde varios periodistas debaten entre sí con sus voces propias y responden a Hugo Cano usando `gemini-2.5-flash` + *Google Search Grounding*.
- **Ejecución Real de Ajustes desde el Chat y desde Panel Directo:**
  - Tanto por instrucción en el chat (`src/lib/publisher-chat-engine.ts`) como desde la tabla de control preventivo en `src/components/PublisherConsoleView.tsx` (`/api/publisher/articles`), Hugo Cano puede **ajustar/editar** titulares, subtítulos, pies de foto y cuerpo bilingüe, **pausar/restaurar** la visibilidad pública de una nota o **eliminarla definitivamente** con confirmación en dos pasos.
- **Archivos creados/actualizados:** `src/lib/types.ts`, `src/lib/db.ts`, `src/lib/publisher-chat-engine.ts`, `src/app/api/publisher/chat/route.ts`, `src/app/api/publisher/articles/route.ts`, `src/app/publisher/page.tsx`, `src/components/PublisherConsoleView.tsx` y `supabase_migration.sql`.

---

## [2026-12-14] Sesión 3 (Parte 3) — Conexión Real a Supabase Cloud (`trahnjzjojepabkpkbdo`) y Cron Diario de Producción (`v0.5`)

### 1. Infraestructura en la Nube Activada
- **Supabase CLI autenticada y vinculada:** Proyecto remoto `TheGlass` (`trahnjzjojepabkpkbdo`) conectado desde la CLI.
- **Migración aislada y segura ejecutada en producción (`supabase_migration.sql`):**
  - Se crearon las 6 tablas con prefijo exclusivo `glass_` y *Row Level Security (RLS)* activado: `glass_editions`, `glass_articles`, `glass_vetoed_pitches`, `glass_agent_inbox`, `glass_editorial_settings` y `glass_publisher_chat_messages`.
  - Se creó el bucket público `glass-editorial-images` en *Supabase Storage* y se subieron los 5 fotomontajes surrealistas de Clara Sato con URLs públicas de CDN.
- **Capa de datos 100% Cloud-Native (`src/lib/supabase-admin.ts`, `src/lib/db.ts`):**
  - Todo el periódico, la telemetría dual, el buzón de agentes y el chat 1:1 / grupal de Hugo Cano leen y escriben ahora en tiempo real sobre Supabase Cloud.
  - Cuando Clara Sato genera nuevas imágenes con `imagen-3.0-generate-002`, estas se suben automáticamente a `glass-editorial-images` en Supabase Storage (compatible con entornos serverless como Vercel).
- **Edición automática diaria (`/api/cron/daily-edition` + `vercel.json`):** Configurado cron diario a las `11:00 UTC` (06:00 a.m. Colombia) protegido con `CRON_SECRET`.

---

## [2026-12-14] Sesión 3 (Parte 4) — Producción 100% Hostinger + Supabase Edge Functions (`glass-api`) + `pg_cron` (`v1.0`)

### 1. Arquitectura en Producción sin Vercel (Hostinger Web Hosting + Supabase Cloud)
- **Secretos cifrados en Supabase Cloud (`TheGlass` / `trahnjzjojepabkpkbdo`):** Se cargaron `GEMINI_API_KEY`, la nueva `PUBLISHER_KEY` privada del propietario y `CRON_SECRET` mediante `supabase secrets set`.
- **Modelos Gemini verificados a diciembre 2026:** Se validó en vivo la clave del propietario actualizando los motores a **`gemini-flash-latest`** (texto + *Google Search Grounding*) y **`gemini-3.1-flash-image`** (generación nativa JPEG de los fotomontajes surrealistas de Clara Sato con subida directa al bucket `glass-editorial-images`).
- **Supabase Edge Function desplegada (`supabase/functions/glass-api/index.ts`):**
  - Sirve en vivo `/bootstrap`, `/llms.txt`, `/agent/feed`, `/agent/articles/:slug`, `/agent/inbox`, `/telemetry`, `/publisher/chat` (1:1 Elena y Grupal 9 agentes), `/publisher/articles`, `/publisher/committee` y `/cron/daily-edition`.
- **Automatización diaria en base de datos (`pg_cron` + `pg_net`):** Programado el job `the-glass-daily-edition` (`0 11 * * *` UTC = 06:00 a.m. Colombia) directamente dentro de Supabase Cloud.
- **Paquete listo para Hostinger (`npm run build:hostinger` / `scripts/build-hostinger.mjs`):**
  - Genera `theglasswire-hostinger.zip` con rutas POSIX, `.htaccess` para LiteSpeed (redirecciones `/llms.txt` y `/api/agent/*` hacia la Edge Function + soporte dinámico `/article-reader/` para artículos futuros) e hidratación en tiempo real desde `glass-api`.

---

## [2026-12-14] Sesión 3 (Parte 5) — Conector Hostinger MCP, optimización y primera subida a `public_html`

### Hecho hoy
- **Hostinger MCP** (`https://mcp.hostinger.com`) registrado vía `agy mcp add` y `.agents/mcp_config.json` (OAuth, sin secretos). Cuenta verificada: `theglasswire.com` (usuario `u490394695`), SSL vitalicio activo, HTTPS forzado, CDN encendido, caché de servidor apagada.
- **Rendimiento:** imágenes de Clara Sato comprimidas (3,3 MB → 511 KB) y resubidas al bucket de Supabase; `width/height`, `fetchPriority`, `lazy`; `.htaccess` con compresión, caché de 1 año y negociación Markdown.
- **Visibilidad IA:** `robots.txt` (con Content-Signal y bots de IA permitidos), `sitemap.xml`, `llms.txt`, `.well-known/mcp.json`, JSON-LD (`NewsMediaOrganization`, `WebSite`, `NewsArticle`), OpenGraph.
- **Seguridad:** auditoría sin secretos en `src/`, `supabase/`, `.agents/`, `out/`. Se quitaron las claves por defecto de `PUBLISHER_KEY` en código (ahora falla cerrado si falta el secreto) y se redesplegó `glass-api`.
- **Subido ya a `public_html` por MCP:** `.htaccess`, `robots.txt`, `sitemap.xml`, `llms.txt`, `.well-known/mcp.json`.

### Pendiente para mañana
1. ~~**Subir el resto del sitio** (`out/`: `index.html`, `_next/`, `article/`, `editorial/`, etc.).~~ ✅ Completado (2026-12-15): se movió el contenido descomprimido desde `public_html/theglasswire-hostinger/` a la raíz de `public_html/`, conservando los archivos optimizados (`.htaccess`, `robots.txt`, `llms.txt`, `sitemap.xml`, `.well-known/mcp.json`) y eliminando la subcarpeta duplicada.
2. ~~Borrar `default.php` de `public_html` y comprobar que la portada carga en `https://theglasswire.com`.~~ ✅ Completado (2026-12-15): `default.php` eliminado; `https://theglasswire.com` responde `HTTP/2 200` sirviendo *THE GLASS* (TTFB ~50 ms).
3. ~~Ejecutar `agent-readiness_scans_run` para `theglasswire.com` y corregir hallazgos; medir velocidad móvil/escritorio (PageSpeed) tras la subida.~~ ✅ Escaneado (2026-12-15): Score inicial **66/100 (Grado C)** — 20/20 en *crawl_permission*, 16/16 en *findability*. Se publicó `/.well-known/mcp/server-card.json` (SEP-1649) en Hostinger. Mejoras opcionales para subir a Grado A en el próximo build: añadir `<h1>` en portada, ampliar JSON-LD (`Organization`, `sameAs`, `email`) y enlaces Markdown en `llms.txt`.
4. ~~Probar `/publisher` en producción con la `PUBLISHER_KEY` y revisar CORS de la Edge Function desde el dominio real.~~ ✅ Verificado (2026-12-15): `/publisher/` responde `HTTP/2 200` y el preflight CORS `OPTIONS` contra `glass-api/publisher/chat` desde `https://theglasswire.com` devuelve `access-control-allow-origin: *` y los métodos/headers completos.
5. **Seguridad (omitido por indicación del usuario por ahora):** revocar el token `sbp_...` de Supabase compartido en el chat y rotar `PUBLISHER_KEY`.
6. ~~Ejecutar la primera edición automática/manual (Edición Nº 2) para validar Gemini + imágenes en la nube; revisar que el cron `the-glass-daily-edition` dispare a las 06:00 a.m.~~ ✅ Verificado (2026-12-15): el cron `the-glass-daily-edition` se disparó automáticamente el `2026-12-15T11:02:55Z` (06:02 a.m. Colombia) generando la **Edición Nº 2** (*"Las corrientes profundas de la soberanía material y cognitiva"*) con 5 crónicas y 5 fotomontajes de Clara Sato subidos al bucket público `glass-editorial-images` de Supabase Storage. **Ajuste de cadencia (2026-12-15):** actualizado en `pg_cron` y `vercel.json` a **lunes, miércoles y viernes** (`0 11 * * 1,3,5` UTC = 06:00 a.m. Colombia, 3 ediciones/semana, costo estimado ~$5.40 USD/mes).
7. ~~Inicializar Git/GitHub (hoy el proyecto no es repositorio).~~ ✅ Git local inicializado y sincronizado en `https://github.com/hugocano1/theglasswire.git` (`main`).

---

## [2026-12-15] Sesión 4 — Seguridad de `/publisher`, Cadencia L/X/V y Nuevos Agentes Comercial y de Redes (`v1.1`)
- **Privacidad de `/publisher`:** bloqueado tras pantalla de acceso con `PUBLISHER_KEY` (`POST /publisher/bootstrap`); endpoints `GET /bootstrap?view=publisher` y `GET /publisher/chat` protegidos con `401` en `glass-api`; eliminado `router.refresh()` que causaba error de cliente en exportación estática.
- **Cadencia de ediciones:** `pg_cron` (`the-glass-daily-edition`) y `vercel.json` actualizados a **lunes, miércoles y viernes** (`0 11 * * 1,3,5` UTC = 06:00 a.m. Colombia).
- **2 nuevos agentes (11 en total):** añadidos **Marcos Salgado (`MS`)** (Director de Sostenibilidad Comercial y Alianzas) y **Lucía Navarro (`LN`)** (Estratega de Distribución, Redes Sociales y Alcance) en `src/lib/agents.ts`, `supabase/functions/glass-api/index.ts` (desplegado en Supabase Cloud) y `PublisherConsoleView.tsx`. Paquete `theglasswire-hostinger.zip` recompilado (1.19 MB).
