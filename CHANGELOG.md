# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Added
- Independent CSS solution selection step (Tailwind CSS / Sass / Less / Plain CSS)
- CSS module templates (`tailwindcss-vite`, `tailwindcss-nextjs`, `sass-vite`, `sass-nextjs`, `less-vite`, `less-nextjs`)
- Compatibility warning when combining Tailwind CSS with Emotion-based UI libraries (e.g. Material-UI)
- shadcn/ui is automatically disabled with a hint when Tailwind CSS is not selected as the CSS solution

### Changed
- Removed Tailwind CSS from UI library options — now handled by the dedicated CSS solution step
- `generateViteConfig` accepts a `cssOption` parameter and injects the `@tailwindcss/vite` plugin when Tailwind is selected
- `generateNextConfig` now uses `cssOption` instead of `uiLibrary` to control Tailwind-related comments
- `mergeModule` accepts an optional `overwrite` parameter; CSS template merging uses `overwrite: true`
- `generate()` wraps temp directory cleanup in `try/finally` to prevent leaks

### Fixed
- CSS template files (`src/index.css`, `app/globals.css`) were silently skipped instead of overwriting base template files of the same name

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
