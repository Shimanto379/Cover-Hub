# Cover Hub

**Create. Customize. Download.**

Cover Hub is a bilingual (English & Bengali) A4 cover page generator tailored for students, researchers, teachers, and professionals in Bangladesh.

## Features
- **8 Document Generators**: Assignment, Lab Report (with optional Index Page), Project Report, Thesis / Research Paper, Internship Report, Application, Resume Cover Letter, and General / Custom Title Page.
- **23 Built-in Templates**: Distinct layouts (Classic, Modern, Minimal, Academic, Formal, Professional, Creative) plus black-and-white ink-saving options for every document type.
- **Live A4 Editor**: Form + Design + Template switching (preserving entered data), undo/redo, zoom, custom fields, field rename/hide, block reordering, overflow detection + Auto-fit, and IndexedDB guest autosave.
- **True A4 Vector PDF Export**: Powered by `puppeteer-core` + `@sparticuz/chromium` with self-hosted WOFF2 fonts (`Inter`, `Tinos`, `Noto Sans Bengali`, `Noto Serif Bengali`, `Hind Siliguri`) and browser Print fallback.
- **Supabase Auth, Storage & RLS**: Optional cloud sync, idempotent guest-to-account migration (`(user_id, guest_local_id)`), magic-byte verified logo uploads, and server-verified Admin Dashboard.

## Local Development

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

On Windows PowerShell if `npm.ps1` is blocked by execution policy, use `npm.cmd run dev`.

## Environment Variables

See `.env.example`:
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` — Server-only service role key (never expose to client)
- `NEXT_PUBLIC_APP_URL` — Public site URL (e.g. `https://cover-hub.vercel.app`)
- `CHROMIUM_EXECUTABLE_PATH` — Optional local Chrome/Edge path for local PDF export

## Database Setup & Migrations

Run the SQL files in `supabase/migrations/` in order in your Supabase SQL Editor or via Supabase CLI:
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_rls_policies.sql`
3. `supabase/migrations/0003_storage_buckets.sql`
4. `supabase/seed.sql`

### Creating the First Admin
After registering a user in Supabase Auth, promote them to admin via SQL Editor:
```sql
UPDATE public.profiles SET role = 'admin' WHERE user_id = '<USER_UUID>';
```

## Testing & Verification

```bash
npm test          # Vitest unit tests
npx tsc --noEmit  # TypeScript strict check
npm run lint      # ESLint
npm run build     # Production Next.js build
```

## Deployment on Vercel

1. Push the repository to GitHub/GitLab/Bitbucket (ensure `package-lock.json` is committed).
2. Import the project in Vercel and configure the environment variables above.
3. Add your Vercel deployment URL to Supabase Authentication **Redirect URLs** (`https://your-domain.vercel.app/auth/callback`).
4. Deploy. `/api/pdf` uses `@sparticuz/chromium` automatically on Linux serverless functions.

## Backups
Use Supabase automated daily database backups (or `pg_dump` via Supabase CLI) and export Storage `logos` bucket objects periodically.
