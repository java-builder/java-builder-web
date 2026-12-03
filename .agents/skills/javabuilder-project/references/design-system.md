# JavaBuilder Design System & Visual Style Guide

Source of truth: `src/app/globals.css`, `components.json`, `src/app/layout.tsx`, and `src/components/ui/*`.

## 1. Color System (60 / 30 / 10 Rule)

Always prefer Tailwind semantic utility classes mapped in `@theme inline` (`src/app/globals.css`) rather than hardcoded hex values or legacy `gray-*` classes.

### Core Tokens

| Role | Tailwind Utility | Light Mode | Dark Mode (Slate-Blue, No `#000`) |
| :--- | :--- | :--- | :--- |
| **Primary Brand (10%)** | `bg-primary`, `text-primary`, `border-primary` | `#EA580C` | `#F97316` |
| **Primary Hover** | `hover:bg-primary-hover` | `#C2410C` | `#EA580C` |
| **Primary Foreground** | `text-primary-foreground` | `#FFFFFF` | `#FFFFFF` |
| **Primary Soft** | `bg-primary-soft`, `border-primary-soft-border` | `#FFF7ED` / `#FFEDD5` | `rgba(249,115,22,0.15)` / `rgba(249,115,22,0.3)` |
| **Secondary / Info** | `bg-secondary`, `text-secondary` | `#2563EB` | `#3B82F6` |
| **Secondary Soft** | `bg-secondary-soft`, `border-secondary-soft-border` | `#EFF6FF` / `#BFDBFE` | `rgba(59,130,246,0.15)` / `rgba(59,130,246,0.3)` |
| **Page Background (60%)** | `bg-background` | `#F8FAFC` | `#0F172A` |
| **Card / Surface (30%)** | `bg-surface`, `bg-card`, `bg-popover` | `#FFFFFF` | `#1E293B` |
| **Muted Surface** | `bg-muted` | `#F1F5F9` | `#334155` |
| **Primary Text** | `text-foreground`, `text-text` | `#0F172A` | `#F8FAFC` |
| **Muted Text** | `text-text-muted`, `text-muted-foreground` | `#64748B` | `#94A3B8` |
| **Border / Input** | `border-border`, `border-input` | `#E2E8F0` | `#334155` |
| **Focus Ring** | `ring-ring`, `ring-primary/30` | `#EA580C` | `#F97316` |

### Status Tokens (Strictly for Status Badges, Alerts, and Validation)

| Status | Light Mode | Dark Mode | Tailwind Classes |
| :--- | :--- | :--- | :--- |
| **Success** | `#16A34A` / `#F0FDF4` / `#BBF7D0` | `#22C55E` / `rgba(34,197,94,0.15)` / `rgba(34,197,94,0.3)` | `bg-success-soft text-success border-success-border` |
| **Warning** | `#F59E0B` / `#FFFBEB` / `#FDE68A` | `#FBBF24` / `rgba(251,191,36,0.15)` / `rgba(251,191,36,0.3)` | `bg-warning-soft text-warning border-warning-border` |
| **Error / Destructive** | `#DC2626` / `#FEF2F2` / `#FECACA` | `#EF4444` / `rgba(239,68,68,0.15)` / `rgba(239,68,68,0.3)` | `bg-error-soft text-error border-error-border` |

### Dynamic Accent & Theme Handling

* `ThemeProvider` (`next-themes`) uses `attribute="class"`, `defaultTheme="light"`, `enableSystem={false}` in `src/providers/index.tsx`.
* Tailwind v4 dark variant is configured via `@custom-variant dark (&:where(.dark, .dark *));`.
* `accent-theme` defaults to `"orange"` via `document.documentElement.dataset.accentTheme`. Use `.bg-accent`, `.text-accent`, `.border-accent`, and `.bg-primary` / `.text-primary` so components respect theme tokens cleanly.
* **Avoid**: `bg-black`, `#000000`, or hardcoded `bg-white` without dark awareness when `bg-surface` / `bg-background` can be used directly.

## 2. Typography & Fonts

Configured in `src/app/layout.tsx` via `next/font/google`:

* **Body UI Font**: `Inter` (`--font-inter`, subsets `["latin", "vietnamese"]`) applied on `body`.
* **Sans / Heading**: `Geist` (`--font-geist-sans`, `--font-sans`, `--font-heading`).
* **Monospace / Code**: `Geist_Mono` (`--font-geist-mono`, `--font-mono`).
* **Mobile Zoom Prevention**: `globals.css` enforces `font-size: 16px !important` on inputs/textareas/selects below `768px` to prevent iOS auto-zoom.

## 3. Shape, Radius, Elevation & Motion

* Base `--radius` is `0.5rem` (`8px`).
* **Buttons** (`src/components/ui/button.tsx`):
  * `shape="default" | "pill" | "form"` -> `rounded-full`
  * `shape="square"` -> `rounded-xl`
  * Click feedback: `active:scale-95`, primary buttons use `shadow-sm shadow-primary/20 hover:shadow-md hover:shadow-primary/25`.
* **Cards & Modals**:
  * Standard container: `rounded-2xl border border-border bg-surface shadow-sm` (modals use `shadow-2xl`).
  * Stat / nested icon containers: `rounded-xl` or `rounded-lg` (`bg-primary-soft border border-primary-soft-border`).
* **Inputs & Select Triggers**:
  * Height `h-9` (`36px` default), `rounded-xl border border-border bg-surface text-foreground shadow-xs`.
  * Focus state: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:border-primary`.
* **Sidebar Active Item Pattern** (see `src/app/admin/layout.tsx`):
  * Active row uses `bg-primary-soft dark:bg-primary/15 text-primary font-semibold rounded-xl` with a left vertical pill indicator (`before:w-1 before:h-5 before:rounded-r-full before:bg-primary`).

## 4. Icons & Imagery

* **Icons**: Default to `lucide-react` (`iconLibrary: "lucide"` in `components.json`). Standard sizes: `w-4 h-4` (`size-4`) inside buttons/nav items, `w-5 h-5` in headers/stat cards.
* **Images**: `next.config.ts` sets `images: { unoptimized: true }`. Static brand/tech assets live under `public/logos/`, `public/banners/`, `public/languages/`, `public/technical-skills/`, `public/sections/`.

## 5. Markdown & Code Blocks

* Prose rendering uses `.prose` classes defined in `src/app/globals.css` with dark mode overrides.
* Syntax highlighting uses `react-syntax-highlighter` / `rehype-highlight` inside `.not-prose` containers; keep `.not-prose` wrappers intact so `globals.css` preserves inline token colors.
