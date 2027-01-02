# Internly frontend

Next.js front end for the Internly NestJS API (CSC4161 final term project).

[Figma design](https://www.figma.com/design/B1T2NOsaN4WQnuZhK6dobm/Internly-Full-Design)

## Run

Start the API first (it uses port 3000), then:

```bash
npm install
cp .env.example .env.local
npm run dev                  # http://localhost:3001
```

Before you push:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

`npm run format` formats the code.

## Docker

The backend repository has a `compose.yaml` that starts the database, the API and this app with one command. For this app alone:

```bash
docker build -t internly-web .
docker run -p 3001:3001 -e API_URL=http://host.docker.internal:3000/api/v1 internly-web
```

There is no API while an image or CI builds. A static page that calls `publicApi()` must handle that, or the build fails.

## Where things go

| Path                                    | What                                                                                                                                                                           |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/app/(site)/`                       | Public pages, with header and footer                                                                                                                                           |
| `src/app/(site)/student/`, `recruiter/` | Pages for that role only. The layout checks it.                                                                                                                                |
| `src/app/admin/`                        | Admin pages, with the sidebar                                                                                                                                                  |
| `src/components/ui/`                    | Shared components: `Button`, `Input`, `Select`, `Textarea`, `Modal`, `Table`, `Pagination`, `Card`, `Badge`, `Alert`, `Avatar`, `Stat`, `Skeleton`, `EmptyState`, `ErrorState` |
| `src/config/navigation.ts`              | The agreed URL of every main page                                                                                                                                              |
| `src/hooks/`                            | `useDebouncedValue`, `useQueryFilters`                                                                                                                                         |
| `src/lib/api/`                          | API client                                                                                                                                                                     |
| `src/lib/auth/`                         | Session and role checks                                                                                                                                                        |
| `src/app/globals.css`                   | Design tokens from Figma                                                                                                                                                       |

## Rules

**Calling the API**

| From                                   | Use                                                              |
| -------------------------------------- | ---------------------------------------------------------------- |
| Server Component, signed-in data (SSR) | `serverApi('/student-profile/me')`                               |
| Server Component, public data (SSG)    | `publicApi('/subscription-plans', { next: { revalidate: 60 } })` |
| Client Component (CSR)                 | `api('/saved-internships')`                                      |

Each has a `...WithMeta` version that also returns pagination. They throw `ApiError` with `status` and `messages`.

The tokens are in httpOnly cookies, so browser code cannot read them. Browser calls go through `/api/backend/*`, which adds the token. The API therefore needs no CORS setup for this app.

**Security:** `src/lib/security/` holds the security headers and the check that refuses changes sent by other websites. A new route handler that changes something must call `isTrustedRequest()`. A script, font or API from another website must first be allowed in `contentSecurityPolicy()`.

**Visitor's address:** the API limits login attempts per address, and `src/instrumentation.ts` makes sure nobody can fake theirs. Behind a proxy or load balancer, set `TRUST_PROXY` to the number of them, usually `1`.

**Signed-in user:** `useSession()` in Client Components, `requireUser()` or `requireRole('ADMIN')` on the server.

**Forms:** Zod schema with the same rules as the back-end DTO, plus React Hook Form. In `catch`, call `applyServerError(form, error, 'email')` to show 400 and 409 errors. Pass `loading` to the submit `Button`.

**Tables:** `useQueryFilters()` for filters, `useDebouncedValue()` for search, `<Pagination>` for pages.

**Styling:** design tokens only, such as `bg-primary`, `text-caption`, `text-h2`, `rounded-md`. Tailwind's default colours are switched off. `text-caption` is a colour; the small text sizes are `text-note` and `text-note-s`.

**Toasts:** `import { toast } from 'sonner'`.

**Charts:** `ColumnChart`, `TrendChart` and `DonutChart` from `@/components/charts`, inside a `<ChartCard>`. They load Recharts with `next/dynamic`. Give each card its own `<Suspense fallback={<ChartCardSkeleton />}>`; `src/app/admin/page.tsx` shows how.
