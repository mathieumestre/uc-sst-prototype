# SST Prototype → Lodge Rebuild

**Date:** 2026-03-27
**Lodge version:** `@usercentrics/ui@0.6.2` (installed — Button variants, Field, Input, etc. confirmed against this version)
**Scope:** Rebuild the entire `app/` directory using `@usercentrics/ui` (Lodge) components
**Backup:** `app-v1/` contains the original prototype (do not delete)

---

## Goal

Replace every UI element in the SST prototype with Lodge equivalents. Where no Lodge component exists, build a custom component in `components/ds-local/` using only Lodge CSS variables — no hardcoded hex values, no arbitrary Tailwind, no shadcn fallbacks. The result must look and feel like a native Usercentrics product.

All existing logic, routing, state management, interactions, and flows are preserved exactly as-is. This is a UI layer replacement only.

---

## Approach: DS-local layer first, then screens

Build all 9 custom components in `components/ds-local/` before touching any screen file. This makes the gap between Lodge and custom clearly visible, and positions the custom components as DS contribution candidates.

---

## Architecture

```
app/
├── components/
│   ├── ds-local/              ← custom-built, DS-token-only
│   │   ├── AppHeader.tsx
│   │   ├── AppSidebar.tsx
│   │   ├── DataTable.tsx
│   │   ├── WizardStepper.tsx
│   │   ├── CircularProgress.tsx
│   │   ├── VideoPlaceholder.tsx
│   │   ├── DnsBlock.tsx
│   │   ├── EmailDraft.tsx
│   │   └── ConfettiBurst.tsx
│   ├── Layout.tsx             ← rebuilt with AppHeader + AppSidebar
│   ├── Overview.tsx           ← rebuilt with Lodge Card, Progress, Badge, Button
│   ├── SGTMContainers.tsx     ← rebuilt with Lodge Card, Badge, Button + DataTable
│   ├── SignalsGateway.tsx     ← rebuilt with Lodge Card, Badge, Button + DataTable
│   └── SetupWizard.tsx        ← rebuilt with Lodge Dialog, Input, Field, Alert + ds-local
├── lib/utils.ts               ← unchanged
├── types.ts                   ← unchanged
└── globals.css                ← unchanged (Lodge CSS already configured)
```

**Retained dependencies:**
- `lucide-react` — icons (Lodge ships no icon set)
- `motion/react` — animations (wizard entrance, confetti, progress bar, email draft)
- `cn()` utility — class merging

---

## Component Map

### Lodge direct matches (14)

| Current element | Lodge component |
|---|---|
| Button (all variants) | `Button` — variant="default\|outline\|ghost\|link" |
| Text input | `Input` + `Field`, `FieldLabel`, `FieldDescription` |
| Textarea | `Textarea` + `Field` |
| Status badge | `Badge` |
| Info callout | `Alert`, `AlertIcon`, `AlertTitle`, `AlertDescription` |
| Linear progress bar | `Progress` |
| Loading spinner | `Spinner` |
| Avatar (initials) | `Avatar`, `AvatarFallback` |
| Breadcrumb | `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbPage`, `BreadcrumbSeparator` |
| Separator | `Separator` |
| Account dropdown | `DropdownMenu` and sub-components |
| Tooltip | `Tooltip`, `TooltipContent`, `TooltipProvider`, `TooltipTrigger` |
| Card | `Card`, `CardHeader`, `CardTitle`, `CardContent`, `CardFooter` |
| Dialog / Modal | `Dialog`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogFooter`, `DialogClose` |
| Links | `Link` |

### Partial matches (2)

| Current element | Lodge component | Adaptation |
|---|---|---|
| Location toggle (Europe / North America) | `RadioGroup`, `RadioGroupItem` | Render each item as a `Button variant="outline"` inside a `RadioGroup`. Selected item: `bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--primary)]`. Unselected: default outline style. Items sit in a `flex gap-2` row. |
| Copy button | `Button` + local state | Add `Tooltip` for "Copied!" feedback |

### DS-local custom builds (9)

See spec below.

---

## DS-local Component Specs

All components use only Lodge CSS variables. `bg-[var(--token)]` Tailwind bracket syntax wrapping CSS variables is permitted — the "no arbitrary Tailwind" constraint means no hardcoded hex/values like `bg-[#111827]`, not the CSS variable bracket form.

### `AppHeader`
- Fixed top bar, `h-12`, `bg-[var(--primary)]`
- Left: Usercentrics logo — `w-7 h-7 rounded-md bg-[var(--brand-600)]` container with the inline shield SVG from `app-v1/components/Layout.tsx` (copy as-is). `fill="white"`.
- Centre: `Breadcrumb` (Lodge) — `text-[var(--primary-foreground)]` with `/60` opacity on separators
- Right: icon buttons (Help, Bell, Grid) as `Button variant="ghost"` + `Tooltip`, vertical dividers as `w-px h-4 bg-[var(--primary-foreground)]/20`, "Starter" `Badge`, `Avatar`/`AvatarFallback`
- All text: `text-[var(--primary-foreground)]`, secondary text at `/60` or `/80` opacity
- **Note:** This is a Lodge gap — propose as a DS contribution

### `AppSidebar`
- `w-52`, `bg-[var(--sidebar)]`, `border-r border-[var(--sidebar-border)]`
- Account selector: `DropdownMenu` trigger with `Avatar` + account name + `ChevronDown`
- Nav items: `Button variant="ghost"` full-width, left-aligned
- Active state: `bg-[var(--sidebar-accent)] text-[var(--sidebar-accent-foreground)]`
- Section labels: `text-[var(--muted-foreground)]`, `text-xs`, uppercase, `tracking-wider`
- Lodge ships `--sidebar-*` tokens even without a Sidebar component

### `DataTable`
- Semantic `<table>` with `thead` / `tbody`
- `thead`: `bg-[var(--muted)]`, `text-[var(--muted-foreground)]`, `text-xs uppercase tracking-wider`
- Rows: `divide-y divide-[var(--border)]`, hover `bg-[var(--accent)]`
- Props: `columns: { key, label, render? }[]`, `rows: Record<string, unknown>[]`
- Empty state: render a single full-width row with `text-[var(--muted-foreground)] text-sm text-center py-8` containing "No data"

### `WizardStepper`
- Vertical list, left panel of the wizard dialog
- Completed: `CheckCircle2` in `text-[var(--success-icon)]`
- Current: filled circle in `bg-[var(--primary)] text-[var(--primary-foreground)]`
- Pending: numbered circle, `text-[var(--muted-foreground)] opacity-50`, `cursor-default`
- Props: `steps: string[]`, `currentStep: number`, `maxReached: number`, `onStepClick: (i: number) => void`
- `maxReached` controls click access: steps where `index > maxReached` get `opacity-50 pointer-events-none` — user can navigate back freely but cannot skip ahead
- `maxReached` is managed entirely by the parent (`SetupWizard.tsx`) via `Math.max(prev.maxReached, newStep)` on each forward navigation — `WizardStepper` is purely presentational

### `CircularProgress`
- SVG viewBox scales with `size` prop: `viewBox="0 0 {size} {size}"`, `width={size}`, `height={size}`, default `size=52`
- Circle: `cx={size/2}`, `cy={size/2}`, `r=(size/2)-4`, `strokeWidth=4`
- Track: `stroke="var(--border)"`
- Fill: `stroke="var(--primary)"`, `strokeDasharray = 2π·r`, `strokeDashoffset = dasharray * (1 - value/100)`
- Props: `value: number` (0–100), `size?: number` (default 52, minimum 24)

### `VideoPlaceholder`
- `aspect-video`, `rounded-lg`, `bg-[var(--muted)]`, `border border-[var(--border)]`
- Centred `Play` icon, `text-[var(--muted-foreground)]`

### `DnsBlock`
- `bg-[var(--muted)]`, `rounded-lg`, `border border-[var(--border)]`
- Monospace table: `font-mono text-xs text-[var(--foreground)]`
- Per-row copy: `Button variant="ghost" size="sm"` + `Tooltip` "Copied!"
- Props: `records: { type, name, value }[]`

### `EmailDraft`
- Toggle header: `Button variant="ghost"` + `ChevronDown` (rotates on open via `motion/react`)
- Body: `bg-[var(--muted)]`, `text-[var(--muted-foreground)]`, `text-sm`
- Animated expand/collapse with `motion/react` `AnimatePresence`
- Props: `subject: string`, `body: string`

### `ConfettiBurst`
- Existing `motion/react` implementation kept
- Color palette updated to Lodge brand tokens. CSS variables cannot be used directly in JS color arrays — resolve them at render time using:
  ```ts
  const style = getComputedStyle(document.documentElement);
  const colors = [
    style.getPropertyValue('--brand-400').trim(),
    style.getPropertyValue('--brand-600').trim(),
    // etc.
  ];
  ```
  Tokens to resolve: `--brand-400`, `--brand-600`, `--success-icon`, `--warning-icon`, `--destructive`, `--muted-foreground`, `--primary`

---

## Implementation Order

1. **`components/ds-local/`** — build all 9 custom components
2. **`Layout.tsx`** — replace with `AppHeader` + `AppSidebar`
3. **`Overview.tsx`** — replace with `Card`, `Progress`, `Badge`, `Button`
4. **`SGTMContainers.tsx`** — replace with `Card`, `Badge`, `Button`, `Alert`, `DataTable`, `CircularProgress`. Three states: idle (educational content + empty state), in-progress (resume card with `CircularProgress` + step counter), completed (`DataTable` of active containers). Reference `app-v1/components/SGTMContainers.tsx` for layout structure and state logic.
5. **`SignalsGateway.tsx`** — mirrors `SGTMContainers.tsx` exactly. Three same states, same Lodge components, different copy and benefit list items. Reference `app-v1/components/SignalsGateway.tsx`.
6. **`SetupWizard.tsx`** — replace with `Dialog`, `Input`, `Textarea`, `Field`, `Alert`, `RadioGroup`, `Button`, `Spinner` + all ds-local components

---

## Token Verification

All Lodge CSS variables used in this spec are confirmed present in `@usercentrics/ui@0.6.2` `dist/theme.css`:

- `--success-icon` ✅ (light + dark mode)
- `--warning-icon` ✅ (light + dark mode)
- `--sidebar`, `--sidebar-foreground`, `--sidebar-accent`, `--sidebar-accent-foreground`, `--sidebar-border`, `--sidebar-primary`, `--sidebar-primary-foreground` ✅
- `--brand-400`, `--brand-600` ✅
- `--card`, `--card-foreground` ✅ (confirmed via `--color-card: var(--card)` alias in theme.css)
- All semantic tokens (`--primary`, `--muted`, `--border`, `--foreground`, `--accent`, `--accent-active`, `--destructive`, `--ring`, `--background`) ✅

`globals.css` is already configured with `@import "@usercentrics/ui/theme.css"` and `@source "@usercentrics/ui"` — no further CSS setup needed.

---

## Constraints

- No shadcn dependencies — none were present to begin with (confirmed: app uses only lucide-react + motion/react + Tailwind)
- No arbitrary hex values in rebuilt components
- No changes to `types.ts`, `lib/utils.ts`, state management, or routing logic
- `app-v1/` backup must not be modified
