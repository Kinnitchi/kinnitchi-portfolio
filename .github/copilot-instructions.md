# Copilot Instructions — Igor Oliveira Portfolio

## Project overview

Single-page portfolio for a TOTVS Fluig specialist, built with **Next.js 14 App Router**, **React 18**,
**TypeScript**, **Tailwind CSS v4** and **Zod v4**. UI copy is Brazilian Portuguese (`lang="pt-BR"`).

The concept is **"Fluxo"**: the page reads as a BPMN process. The hero is the start event, each section is a
numbered activity (`steps` in `data/portfolio.ts`), and the contact section is the end event. A scroll-driven
"spine" runs in the left gutter on `lg+` screens.

## Structure

- `app/` — `layout.tsx` (fonts, metadata, JSON-LD), `page.tsx`, `api/contact/route.ts`, `opengraph-image.tsx`, `icon.svg`
- `sections/` — one Server Component per section: Hero, Proof, About, Capabilities, Cases (+ GithubRepos), Experience, Contact
- `components/` — client islands (`Navbar`, `ContactForm`, `CopyEmailButton`, `HeroDiagram`, `ScrollRegion`),
  diagram rendering (`ProcessDiagram`, `FlowSpine`), `Footer`
- `components/ui/` — primitives: `SectionFrame` (section + gutter + spine), `Section` (step label + h2 + lead),
  `ButtonLink`, `ExternalLink`, `TagList`, `Emphasis`
- `lib/` — pure, tested logic: `diagram.ts`, `contact.ts`, `contact-handler.ts`, `email.ts`, `rate-limit.ts`, `github.ts`, `utils.ts`
- `hooks/useActiveSection.ts` — active step via IntersectionObserver
- `data/portfolio.ts` — **all** content. Never hardcode copy in components.
- `styles/globals.css` — design tokens (`@theme`), custom utilities (`@utility`), spine and diagram styles

## Conventions

- Server Components by default; add `"use client"` only for state, effects, or event handlers.
- Props use named `interface`s; no `React.FC`. Use the `@/` path alias.
- Style with Tailwind utilities and the tokens in `globals.css`: colours `ink`, `surface`, `paper`, `muted`,
  `line`, `line-strong`, `signal`, `danger`; fonts `font-serif` / `font-sans` / `font-mono`; easings
  `--ease-out`, `--ease-in-out`, `--ease-drawer`. Typography utilities: `display-1/2/3`, `eyebrow`, `lead`.
- `signal` (#ff5a1f) marks **active state only** (current step, live dot, end event). Don't use it for decoration.
- Layout grids need an explicit base column (`grid-cols-1`) so wide children (diagrams) cannot widen the page.
- Validate every external input with Zod: request bodies, API responses, GitHub data.
- New diagrams are data: add a `DiagramSpec` (nodes on a col/row grid plus edges) to `data/portfolio.ts`.

## Motion rules

Motion is a fixed budget. Do not add libraries (no framer-motion or Lenis) or new effects without a reason.

- Allowed: the hero entrance (`.rise`, played once), the hero token (WAAPI), the scroll-driven spine (pure CSS),
  press feedback (`.press`, `scale(.97)`), and icon/label morphs (`.morph-item`).
- Rejected on purpose: per-section fade-ups, parallax, count-ups, custom cursors, magnetic buttons, marquees, preloaders.
- Animate only `transform`, `opacity` and `filter`. UI transitions stay under 300ms with `--ease-out`.
- Every effect needs a `prefers-reduced-motion: reduce` fallback (fade only, or static) and, for scroll-driven
  CSS, an `@supports (animation-timeline: view())` guard.

## Accessibility

One `h1` (in the hero). Sections are `aria-labelledby` their h2. Diagrams are `role="img"` with a text description
from `describeDiagram`. Status changes use `role="status"`/`role="alert"`. Keep the menu's focus management,
Escape handling and skip link working. External links go through `ExternalLink` (adds `rel` and an sr-only hint).

## Contact API

`lib/contact-handler.ts` is dependency-injected (limiter, env, sender, logger) and covered by unit tests. Secrets
come only from env (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`). Never log the visitor's message.
Responses use the envelope `{ success, error, fieldErrors? }`.

## Workflow

```bash
npm run dev
npm run lint && npm run typecheck
npm run test:coverage     # Vitest, 80% minimum
npm run build && npm run test:e2e   # Playwright, desktop + Pixel 7
```

Write tests first for logic in `lib/`, hooks and client islands. Content changes need no tests, except the
invariants in `data/portfolio.test.ts`.
