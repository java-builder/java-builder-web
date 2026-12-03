---
name: javabuilder-project
description: >-
  Project architecture, design tokens, color system, UI component primitives,
  and coding conventions for JavaBuilder Web (javabuilder.online). Use this skill
  whenever creating, modifying, refactoring, or reviewing any page, component,
  hook, service, API integration, or style in this Next.js repository.
---

# JavaBuilder Web — Project Standards & Skill

Reference guide for building features that match the existing architecture, 60/30/10 design system, light/dark themes, and TypeScript conventions of `javabuilder.online`.

## Tech Stack Overview

* **Framework**: Next.js 15 (`^15.5.9`, App Router, Turbopack), React `19.1.0`, TypeScript `^5` (`strict: true`, path alias `@/*` -> `./src/*`).
* **Styling & UI**: Tailwind CSS v4 (`@tailwindcss/postcss`), `tw-animate-css`, `shadcn` (`base-nova` style, `@base-ui/react`), `class-variance-authority`, `clsx` + `tailwind-merge` (`cn()` in `src/lib/utils.ts`), `lucide-react` (primary icon library).
* **Data & State**: `@tanstack/react-query` (`^5.86.0`), `axios` (`^1.11.0`) with JWT refresh-token queue, React Contexts (`AuthContext`, `I18nContext`, `SettingsContext`, `SidebarContext`).
* **Notifications & Dialogs**: `react-hot-toast` (toasts via `ToastProvider`), custom `ConfirmModal` / `useConfirm()` in `src/components/ui/confirm-modal.tsx` (prefer over raw browser `confirm()` or new SweetAlert calls).
* **Other Core Libraries**: `next-themes` (`class` strategy), `react-hook-form`, `@stomp/stompjs` (WebSocket), `firebase` (FCM push notifications), `recharts`, `react-markdown` + `remark-gfm` + `rehype-highlight` / `react-syntax-highlighter`, `@marsidev/react-turnstile`.

## Mandatory Rules When Working in This Repo

1. **Use Semantic Design Tokens (No Arbitrary Palette Drift)**:
   * Follow the **60 / 30 / 10** palette defined in `src/app/globals.css`:
     * **60% Neutral Background**: `bg-background` (`#F8FAFC` light / `#0F172A` dark)
     * **30% Surface & Text**: `bg-surface` / `bg-card` (`#FFFFFF` light / `#1E293B` dark), `text-foreground` (`#0F172A` light / `#F8FAFC` dark), `text-text-muted` / `text-muted-foreground` (`#64748B` light / `#94A3B8` dark), `border-border` (`#E2E8F0` light / `#334155` dark)
     * **10% Brand Primary**: `bg-primary` / `text-primary` (`#EA580C` light / `#F97316` dark), `bg-primary-hover` (`#C2410C` light / `#EA580C` dark), `bg-primary-soft`, `border-primary-soft-border`
     * **Secondary / Info**: `bg-secondary` / `text-secondary` (`#2563EB` light / `#3B82F6` dark)
     * **Status Badges Only**: `success` (`#16A34A` / `#22C55E`), `warning` (`#F59E0B` / `#FBBF24`), `error` / `destructive` (`#DC2626` / `#EF4444`) with their `-soft` and `-border` pairs.
   * **Never use pure `#000000`** for dark backgrounds; use Slate-Blue family (`#0F172A`, `#1E293B`, `#334155`).
   * Full token table and component styling specs: [Design System Reference](./references/design-system.md).

2. **Reuse Existing `src/components/ui/*` Primitives**:
   * Buttons: `Button` from `@/components/ui/button` (supports `variant`: `default`/`primary`, `secondary`, `outline`, `ghost`, `destructive`, `link`, `navy`, `orange`; `shape`: `default`/`pill` -> `rounded-full`, `square` -> `rounded-xl`; `loading` prop).
   * Cards: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter` from `@/components/ui/card` (`rounded-2xl border border-border bg-surface`).
   * Form Inputs & Selects: `Input` (`@/components/ui/input`), `FilterSelect` / `Select` (`@/components/ui/select`), `ConfirmModal` / `useConfirm` (`@/components/ui/confirm-modal`), `Table*` (`@/components/ui/table`), `Pagination` (`@/components/ui/pagination`), `MarkdownEditor` / `MarkdownViewer`.

3. **Respect Layered Architecture (`api` -> `services` -> `hooks` -> `components` -> `app`)**:
   * All endpoint paths belong in `src/api/api.ts` (`API` constant). Never hardcode API URLs inside components.
   * All HTTP calls go through `apiClient` in `src/api/axios.ts` inside `src/services/*.service.ts`, typed with `ApiResponse<T>` / `PageResponse<T>` (`src/types/api.ts`) and domain types (`src/types/*.ts`).
   * Client data fetching & mutations live in `src/hooks/*.ts` wrapping `@tanstack/react-query`.
   * App Router pages split Server Entry (`page.tsx` + `metadata.ts` using `generateSEO()` from `@/lib/seo`) from Client UI (`*Client.tsx` with `"use client"`).
   * Detailed conventions & directory map: [Architecture & Conventions Reference](./references/architecture-and-conventions.md).

4. **Support All 4 Locales (`vi`, `en`, `ja`, `ko`)**:
   * User-facing text in shared/new UI should integrate with `useI18n()` (`t("...")`) from `@/contexts/I18nContext` and add keys across `src/i18n/messages/{en,vi,ja,ko}.ts` (with `en` as `defaultLocale` defining `TranslationKey`).

5. **Preserve Layout & Route Protection**:
   * `ConditionalLayout` (`src/components/layouts/ConditionalLayout.tsx`) manages sidebar offset and `TopHeader`; full-screen/auth/admin routes (`/admin`, `/login`, `/register`, `/learn`, `/docs`, etc.) are listed in `noMarginRoutes`.
   * Authenticated / admin routes must wrap content in `<ProtectedRoute>` or `<ProtectedRoute requireAdmin={true}>` (`src/components/auth/ProtectedRoute.tsx`).

## Verification Workflow After Changes

Before finishing any code change, verify with the project's scripts from `package.json`:

1. **TypeScript check**: `npx tsc --noEmit`
2. **Lint check**: `npm run lint`
3. **Production build check** (for routing, metadata, SSR/Client boundaries, or CSS changes): `npm run build` (runs `generate-sw` + `next build --turbopack`)
