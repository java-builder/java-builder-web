# JavaBuilder Architecture & Coding Conventions

## 1. Directory Structure (`src/`)

```text
src/
├── api/
│   ├── api.ts              # Centralized `API` endpoint map
│   └── axios.ts            # `apiClient` instance, Bearer token & Accept-Language headers, 401 refresh queue
├── app/                    # Next.js App Router pages, layouts, metadata, route-specific *Client.tsx
│   ├── admin/              # Admin dashboard routes (guarded by AdminLayout + ProtectedRoute requireAdmin)
│   ├── globals.css         # Design tokens, dark mode overrides, animations, prose styles
│   └── layout.tsx          # Root server layout: fonts, SEO JSON-LD, cookies locale, Providers
├── components/
│   ├── ui/                 # Reusable primitives (Button, Card, Input, FilterSelect/Select, Table, ConfirmModal, Pagination, MarkdownEditor/Viewer)
│   ├── admin/              # Domain-organized admin UIs (blogs, categories, challenges, courses, exercises, users, etc.)
│   ├── auth/               # ProtectedRoute, UnauthorizedModal, OAuth/Turnstile/Passkey UI
│   ├── layouts/            # ConditionalLayout, ConditionalSidebar, TopHeader
│   ├── sidebar/            # User sidebar, MobileSidebar, menuData
│   └── <domain>/           # Feature components matching routes (courses, challenges, qna, roadmap, profile, etc.)
├── configuration/          # Firebase & OAuth2 (Google, GitHub, LinkedIn) configs
├── contexts/               # AuthContext, I18nContext, SettingsContext, SidebarContext, AdminOverviewContext
├── hooks/                  # React Query hooks & domain helpers (useCourses, useCurrentUser, useConfirm, etc.)
├── i18n/                   # config.ts + messages/{en,vi,ja,ko}.ts
├── lib/                    # seo.ts, utils.ts (`cn`), settings-config.ts, websocket.ts
├── providers/              # src/providers/index.tsx (composed provider tree)
├── services/               # Typed API clients calling `apiClient` + `API`
├── types/                  # API wrappers (`api.ts`) & domain DTO interfaces
└── utils/                  # apiError.ts, dateUtils.ts, formatters.ts, markdown.ts, validations.ts
```

## 2. Page & Routing Pattern

Follow the Server-Entry + Client-View separation used in routes such as `src/app/courses/`:

1. **`page.tsx`** (Server Component by default): Exports `metadata` and renders the `*Client` component.
2. **`metadata.ts`**: Uses `generateSEO({ title, description, url, tags })` from `@/lib/seo`.
3. **`*Client.tsx`** (`"use client"`): Contains interactive state, React Query hooks, filters, and UI rendering.
4. **Layout Rules** (`src/components/layouts/ConditionalLayout.tsx`):
   * User-facing pages automatically receive `TopHeader` and `Sidebar` margin (`lg:ml-64` or `lg:ml-20` when collapsed).
   * Full-bleed/custom-shell routes (`/admin`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/terms`, `/privacy-policy`, `/oauth2/callback`, `/learn`, `/docs`) suppress the default sidebar margin and `TopHeader` via `noMarginRoutes`. When adding a new full-screen route, update `noMarginRoutes` in both `ConditionalLayout.tsx` and `ConditionalSidebar.tsx` if needed.

## 3. API, Service & Hook Layering

### Adding a New Backend Integration

1. **Types (`src/types/<domain>.ts`)**: Define request/response interfaces. Wrap responses using `ApiResponse<T>` (`{ code, message?, data? }`) and paginated lists using `PageResponse<T>` (`{ currentPage, pageSize, totalPages, totalElements, data }`) from `@/types/api`.
2. **Endpoints (`src/api/api.ts`)**: Add static routes or `(id: string) => ...` builders to `API`.
3. **Service (`src/services/<domain>.service.ts`)**: Export a service object (e.g., `export const courseApi = { ... }`) using `apiClient` from `@/api/axios`. Return `response.data`.
4. **Hook (`src/hooks/use<Domain>.ts`)**: Add `"use client"` and wrap calls with `useQuery` / `useMutation` from `@tanstack/react-query`.
   * Default `QueryClient` options in `src/providers/index.tsx`: `refetchOnWindowFocus: false`, `retry: 1`, `staleTime: 60 * 1000`.
   * Override `staleTime` / `gcTime` per hook where appropriate (e.g., `10 * 60 * 1000` for catalog lists).

### Axios Interceptor Behavior (`src/api/axios.ts`)

* Attaches `Authorization: Bearer <access_token>` from `localStorage` for non-anonymous endpoints and `Accept-Language` from `localStorage.getItem(localeStorageKey)`.
* Rejects responses where `apiResponse.code < 200 || apiResponse.code > 299`.
* Handles `401` automatically:
  * Retries `isPublicEndpoint` GET requests once without `Authorization`.
  * Deduplicates concurrent token refreshes via a shared `refreshPromise` calling `/api/v1/auth/refresh` (`withCredentials: true`), clearing storage and redirecting to `/login` on failure.
* Use `getErrorMessage(error, fallback)` and `isRateLimitError(error)` from `@/utils/apiError.ts` for consistent error display.

## 4. Provider Hierarchy (`src/providers/index.tsx`)

Order of providers wrapping the app:
`QueryClientProvider` -> `ThemeProvider` -> `I18nProvider` -> `AuthProvider` -> `PresenceProvider` -> `SettingsProvider` -> `SidebarProvider` -> `PushNotificationProvider` -> `{children}` + `ToastProvider`.

## 5. Authentication & Admin Access

* Regular users: `AuthContext` checks local token presence on mount; expired tokens are refreshed lazily by `apiClient`.
* Admin routes (`/admin/**`): `src/app/admin/layout.tsx` wraps children in `<ProtectedRoute requireAdmin={true}>`, which invokes `checkAdmin()` (`/api/v1/auth/introspect`) and checks `"ADMIN"` in `authorities`. Unauthorized users see `<UnauthorizedModal />`.

## 6. Internationalization (`i18n`)

* Supported locales (`src/i18n/config.ts`): `["vi", "en", "ja", "ko"]`, `defaultLocale = "en"`, stored in both `localStorage` and cookie under `javabuilder_locale`.
* Always read `t` and `locale` via `useI18n()` from `@/contexts/I18nContext`.
* When adding translation keys, update `src/i18n/messages/en.ts` first (since `TranslationKey` is derived from `messages[defaultLocale]`), then add matching keys to `vi.ts`, `ja.ts`, and `ko.ts`.
* Note: `isSwitching` becomes `true` for 1s on locale switch so layouts (like `AdminLayout`) can render a smooth skeleton transition.

## 7. Naming & Code Hygiene

* **Files**: Components in `PascalCase.tsx` (`CourseCard.tsx`, `ConfirmModal` in `confirm-modal.tsx` for `ui/`), hooks in `camelCase.ts` (`useCourses.ts`), services in `<domain>.service.ts`, types in `<domain>.ts`.
* **Barrel Exports**: Complex feature folders (e.g., `src/components/admin/categories/index.ts`, `src/components/sidebar/index.ts`) export public components via `index.ts`.
* **Client Directive**: Add `"use client";` at line 1 only for components using hooks, browser APIs, event handlers, or client contexts.
* **ESLint**: Configured with `next/core-web-vitals` and `next/typescript` (`eslint.config.mjs`). Fix all type and hook lint warnings before finishing.
