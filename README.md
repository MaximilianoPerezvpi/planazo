# 🍿 Movie Matcher

Decidí con tus amigos qué película mirar, sin peleas. Creás una sala, compartís
un código y cada uno **desliza películas tipo Tinder** (derecha = me copa,
izquierda = paso). Cuando **todos coinciden** en la misma peli… ¡es **MATCH**!

Cada carta muestra **póster, puntuación, géneros y sinopsis**, y al abrir el
detalle ves el **trailer**, la **puntuación de IMDb**, los **géneros**, la
**sinopsis completa** y **en qué plataforma de streaming está disponible**.
Todo en **tiempo real**: los participantes, los swipes y los matches se
sincronizan al instante.

## ✨ Características

- **Salas con código** para compartir (link o Web Share nativo).
- **Sin registro:** cada amigo entra con un apodo y un emoji (auth anónima de
  Supabase). Cero fricción.
- **Deck estilo Tinder** con animaciones suaves (arrastre, sellos LIKE/NOPE,
  botones y atajos de teclado ← / →).
- **MATCH en tiempo real** con celebración a pantalla completa y confeti.
- **Detalle rico:** trailer de YouTube, IMDb, géneros, sinopsis y plataformas.
- **Filtros de sala:** género, región de streaming y puntuación mínima.
- **Panel de matches** para repasar todas las coincidencias.
- **Responsive** y con estética cinematográfica (modo oscuro).
- **Listo para producción:** la lógica de match vive en Postgres (trigger
  transaccional), no en el cliente → sin condiciones de carrera.

## 🧱 Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript** estricto
- **Supabase** — Auth anónima, PostgreSQL con **RLS** y **Realtime**
- **TMDB API** (datos de películas) vía Route Handlers server-side
- **OMDb** (opcional) para la puntuación real de IMDb
- **Tailwind CSS** + **shadcn/ui** + **Framer Motion** + **Lucide**

## 🚀 Puesta en marcha

### 1. Configurar Supabase

1. Creá un proyecto en [app.supabase.com](https://app.supabase.com).
2. **SQL Editor → New query:** ejecutá **primero**
   [`supabase/migrations/0001_init.sql`](supabase/migrations/0001_init.sql) y
   **después**
   [`supabase/migrations/0002_movie_matcher.sql`](supabase/migrations/0002_movie_matcher.sql).
   Eso crea `rooms`, `room_members`, `swipes`, `matches`, las políticas de RLS,
   el **trigger de match** y habilita **Realtime** en esas tablas.
3. **Authentication → Providers → Anonymous → ENABLE.**
   (Es lo que permite entrar solo con un apodo.)
4. **Project Settings → API** → copiá:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 2. Configurar TMDB (y opcionalmente OMDb)

1. Creá una cuenta gratis en TMDB y generá una key en
   [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api).
2. Copiá el **API Read Access Token (v4)** → `TMDB_ACCESS_TOKEN`
   (o la **API Key v3** → `TMDB_API_KEY`).
3. *(Opcional)* Para mostrar la puntuación **real de IMDb**, sacá una key gratis
   en [omdbapi.com](https://www.omdbapi.com/apikey.aspx) → `OMDB_API_KEY`.
   Sin ella, se muestra el promedio de votos de TMDB.

### 3. Variables de entorno

```bash
cp .env.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000

TMDB_ACCESS_TOKEN=eyJ...        # o TMDB_API_KEY=...
TMDB_LANGUAGE=es-ES
OMDB_API_KEY=                   # opcional (IMDb real)
```

> Las keys de TMDB/OMDb **no** llevan prefijo `NEXT_PUBLIC_`: viven solo en el
> servidor y se consumen a través de `/api/*`, nunca se exponen al navegador.

### 4. Correr en local

```bash
npm install
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000), creá una sala y abrí el
link en otra pestaña (o mandáselo a un amigo) para probar el tiempo real.

Scripts: `npm run dev` · `npm run build` · `npm run start` · `npm run lint` ·
`npm run typecheck`.

### 5. Deploy en Vercel

1. Subí el repo y hacé **Import** en Vercel (Next.js se detecta solo).
2. Cargá todas las variables de entorno (incluidas las de TMDB/OMDb).
3. Poné tu dominio en `NEXT_PUBLIC_SITE_URL` (sin barra final).
4. **Deploy.**

## 🎬 Cómo funciona el MATCH

1. Cada swipe se guarda en la tabla `swipes` (`liked = true/false`).
2. Un **trigger `AFTER INSERT`** (`check_room_match`, `security definer`) cuenta,
   dentro de la misma transacción, cuántos miembros dieron like a esa peli.
3. Si **todos** los miembros presentes la likearon, inserta una fila en
   `matches` (idempotente, `on conflict do nothing`).
4. **Supabase Realtime** difunde esa fila y a todos les aparece el overlay de
   ¡MATCH! al mismo tiempo.

Hacer el conteo en la base (y no en el cliente) evita condiciones de carrera
cuando varios deslizan a la vez.

## 🗂️ Estructura (lo nuevo de Movie Matcher)

```
src/
├── app/
│   ├── page.tsx                     # inicio: crear / unirse a una sala
│   ├── room/[code]/page.tsx         # la sala (lobby → deck → matches)
│   └── api/
│       ├── genres/route.ts          # géneros de TMDB
│       └── movies/route.ts          # deck (discover)
│       └── movies/[id]/route.ts     # detalle: trailer, IMDb, plataformas
├── components/matcher/
│   ├── home.tsx                     # landing crear/unirse
│   ├── room-client.tsx              # orquestador de la sala
│   ├── room-lobby.tsx               # sala de espera + compartir código
│   ├── swipe-deck.tsx               # mazo estilo Tinder (Framer Motion)
│   ├── movie-card.tsx               # cara de la carta
│   ├── movie-detail-sheet.tsx       # detalle completo
│   ├── match-overlay.tsx            # celebración de MATCH + confeti
│   ├── matches-panel.tsx            # repaso de coincidencias
│   ├── members-bar.tsx              # participantes en vivo (presencia)
│   ├── join-gate.tsx                # ingreso con apodo/emoji
│   ├── rating-badge · genre-pills · providers-row · trailer-embed
├── hooks/use-room.ts                # estado en vivo de la sala (Realtime)
├── lib/
│   ├── tmdb.ts                      # cliente TMDB server-side (+OMDb)
│   └── movie-matcher/               # tipos, sesión anónima, constantes
supabase/migrations/
├── 0001_init.sql                    # base del starter
└── 0002_movie_matcher.sql           # salas, swipes, matches, RLS, realtime
```

> El starter original (auth por email, dashboard, CRUD de proyectos) sigue
> disponible bajo `/login`, `/dashboard`, etc. Movie Matcher vive en `/` y
> `/room/[code]` y no requiere ese login.

## Licencia

MIT.
