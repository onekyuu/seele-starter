# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

## [0.6.0] - 2026-07-12

### Added
- **Provider composition layer** (`src/lib/compose-providers.ts`): The generator now builds a `src/providers.tsx` (or `.jsx`) file that correctly nests all selected React providers — solving the critical issue where UI module templates would overwrite data-fetching module providers
  - Vite projects: uses a module-level `queryClient` singleton (no re-renders on navigation)
  - Next.js projects: uses `useState`-based `QueryClient` to prevent shared state between requests; adds `'use client'` directive automatically
  - Provider nesting order: data-fetching (TanStack/SWR) → UI library (AntD/MUI) → `{children}`
  - Emits a lean passthrough component (`<>{children}</>`) when no providers are needed, so `main.tsx` / `layout.tsx` never need to change shape
- **`seele-starter template add`** CLI command: standalone command to add a custom template (UI library, HTTP client, or addon) to `~/.seele-starter/config.json` without going through project init
- **Auto `git init`**: the generator now initialises a git repository in the generated project after file copy; skipped silently if `.git/` already exists (merge mode)
- **`generateNextLayout()`**: dynamically generates `src/app/layout.tsx` (or `.js`) per-project; correctly places `<AntdRegistry>` (SSR CSS flush, server component) outside the client-side `<Providers>` for AntD + Next.js combinations

### Changed
- **SWR HTTP client support expanded**: SWR data-fetching module now works with both Fetch and Axios HTTP clients (previously only Fetch was functional due to a bundled axios `api-client.ts` that conflicted with the http-client module)
- **MUI + Next.js SSR fixed**: `ThemeProvider` and `CssBaseline` are now rendered inside the client-side `<Providers>` component, not directly in `layout.tsx` (which is a Server Component in Next.js App Router)
- **Vite + AntD cleanup fixed**: `src/app/` directory is now always removed for Vite projects regardless of UI library; previously it was incorrectly preserved for AntD (AntdRegistry is a Next.js-only concern)
- **`shadcn/components.json` CSS path corrected for Next.js**: the generator patches `tailwind.css` from `src/index.css` to `src/app/globals.css` so `npx shadcn add <component>` works out of the box in Next.js projects
- **`@ant-design/nextjs-registry` added to AntD template dependencies**: `AntdRegistry.tsx` references this package; it was previously missing, causing `npm install` failures for Next.js + AntD projects
- **Dual-framework env var support in HTTP clients**: `api-client.ts`/`.js` for both Fetch and Axios now reads `VITE_API_URL ?? NEXT_PUBLIC_API_URL` so the same template works in both Vite and Next.js projects without manual edits
- **`addons` prompt message localised**: previously hardcoded in English; now uses `t.addons.message` (zh / en / ja)
- **`buildAppliedSummary` internationalised**: "Applied templates:" and "No templates applied." strings now come from locale config
- **Base `layout.tsx` simplified**: removed Geist font imports from the base Next.js template; the generator always overwrites `layout.tsx` with `generateNextLayout()`, so the base template is now a clean minimal fallback

### Fixed
- **`runGitClone` parameter order**: arguments were passed as `(ref, url, targetDir)` but the function signature is `(url, targetDir, branch)` — caused all remote template cloning to fail silently
- **`cachedAt` / `cacheAt` field name mismatch**: cache metadata was written as `cacheAt` but read as `cachedAt`, causing `seele-starter template list` to display `Invalid Date`
- **`tanstack-query/src/app/provider.ts` extension**: file contained JSX but had a `.ts` extension instead of `.tsx`/`.jsx`, causing TypeScript compile errors in generated Next.js + TanStack projects
- **SWR module leftover files removed**: `src/lib/api-client.*`, `src/lib/http-error.*`, `src/lib/swr-config.*` were pre-refactor artifacts that no longer belong in the SWR module; their presence caused broken builds when HTTP client was set to None

### Removed (template internals)
- `data-fetching/tanstack-query/src/main.tsx` and `main.jsx` — replaced by base template + provider composition
- `data-fetching/tanstack-query/src/app/provider.*` — replaced by `generateProvidersFile()`
- `data-fetching/tanstack-query/src/app/useExampleQuery.*` — example hooks now live exclusively in `src/hooks/`
- `data-fetching/swr/src/lib/api-client.*`, `http-error.*`, `swr-config.*` — pre-refactor leftovers
- `data-fetching/swr/src/app/provider.*`, `useExampleQuery.*` — replaced by provider composition
- `ui/antd/src/main.*`, `ui/antd/src/app/layout.*` — replaced by base template + `generateNextLayout()`
- `ui/mui/src/main.*`, `ui/mui/src/app/layout.*` — same as above

---

## [0.5.0] - 2026-05-10

### Added
- **TUI custom template**: Users can now add custom templates (UI libraries, HTTP clients, addons) directly from the TUI when prompted
  - Select "Custom" option → enter template details → template is cloned to `~/.seele-starter/cache/` and config saved to `~/.seele-starter/config.json`
  - Works for UI library, HTTP client, and addon selections
- **Remote template support**: Custom templates can now be fetched from git repositories via `source` field in `seele.config.json`
- **CLI commands**:
  - `seele-starter template list` — list cached remote templates
  - `seele-starter template update [name]` — update cached remote templates
  - `seele-starter template remove <name>` — remove cached remote template
  - `seele-starter cache clean` — clean all cached templates
- **Internationalization for CLI commands**: All CLI output messages are now localized (en / zh / ja)

### Changed
- `src/config/loader.ts`: `expandTiele` renamed to `expandTilde`; supports remote template sources

---

## [0.4.0] - 2026-03-25

### Added
- **Templates restructure**: Unified template modules under `templates/modules/` with merged CSS, UI, and data-fetching templates
  - CSS: `tailwindcss/`, `sass/`, `less/` each support both Vite and Next.js
  - UI: `antd/`, `mui/`, `shadcn/` each support both Vite and Next.js
  - Data-fetching: `tanstack-query/` and `swr/` merged to support all HTTP client options
  - HTTP client: `http-client/fetch/` and `http-client/axios/` as independent modules
  - Next.js templates: `app/` directory moved to `src/app/` for consistent structure
- Independent CSS solution selection step (Tailwind CSS / Sass / Less / Plain CSS)
- Auto-update dependencies to latest stable versions (`npm/pnpm/yarn update --latest`) after project generation
- `src/config/versions.ts`: Centralized version constants for all dependencies
- `src/lib/project-cleaner.ts`: Unified cleanup logic for framework-specific files
- Compatibility warning when combining Tailwind CSS with Emotion-based UI libraries (e.g. Material-UI)
- shadcn/ui is automatically disabled with a hint when Tailwind CSS is not selected

### Changed
- **TailwindCSS v4 support**: 
  - Next.js uses `@tailwindcss/postcss` plugin via `postcss.config.mjs`
  - Vite uses `@tailwindcss/vite` plugin
  - `generateViteConfig` accepts `cssOption` parameter
  - `generateNextConfig` now uses `cssOption` instead of `uiLibrary`
- `mergeModule` accepts optional `overwrite` parameter; CSS template merging uses `overwrite: true`
- `generate()` wraps temp directory cleanup in `try/finally` to prevent leaks
- Tests moved to `src/__tests__/` directory; `generator.test.ts` split into `generator.test.ts` and `generator-modules.test.ts`

### Fixed
- CSS template files (`src/index.css`, `app/globals.css`) were silently skipped instead of overwriting base template files of the same name
- `cleanupFrameworkFiles` incorrectly deleted `src/app/` for Vite + Antd combinations — now preserves `src/app/` and `AntdRegistry` files when Antd is selected
- Test race condition: `Date.now()` replaced with `crypto.randomUUID()` for temp directory naming

---

## [0.1.0] - 2026-03-22

### Added
- Local custom template support via `seele.config.json` (custom UI library, HTTP client, and addon template paths)
- Config file loading, validation, and merging logic (`src/config/`)
- Handling for existing target directories (overwrite / merge / cancel)
- Optional automatic dependency installation after project generation
- Unit tests (vitest) and end-to-end integration tests
- GitHub Actions CI/CD pipeline — publishes to npm automatically on version bump
- Additional locale strings for overwrite, installDeps, and config error messages (zh / en / ja)
- Demo GIF added to README

### Changed
- Refactored `generator.ts` into modular utility files under `src/lib/`
- Renamed SWR template directory from `swr/` to `swr-fetch/` to match naming convention
- Extracted enum types from locale type definitions into `src/types.ts`

### Fixed
- Resolved `flatted` dependency audit vulnerability by overriding to v3.4.2

---

## [0.0.1] - 2026-03-21

### Added
- Initial release
- Interactive CLI with three language support (English / Chinese / Japanese)
- Build tool selection (Vite / Next.js)
- Package manager selection (npm / yarn / pnpm)
- TypeScript toggle
- Click-to-component Inspector toggle (Vite only)
- Data fetching solution selection (TanStack Query / SWR)
- HTTP client selection (Fetch / Axios)
- UI library selection (Tailwind CSS / Ant Design / Material-UI / shadcn/ui)
