# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Added
- **TUI custom template**: Users can now add custom templates (UI libraries, HTTP clients, addons) directly from the TUI when prompted
  - Select "Custom" option → enter template details → template is cloned to `~/.seele-starter/cache/` and config saved to `~/.seele-starter/config.json`
  - Works for UI library, HTTP client, and addon selections
- **Remote template support**: Custom templates can now be fetched from git repositories via `source` field in `seele.config.json`
- **CLI commands**:
  - `seele-starter template list` — list cached remote templates
  - `seele-starter template update [name]` — update cached remote templates
  - `seele-starter template remove <name>` — remove cached remote template
  - `seele-starter cache clean` — clean all remote template cache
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
