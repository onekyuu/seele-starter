# Seele Starter

**English | [中文](docs/README.zh.md) | [日本語](docs/README.ja.md)**

[![CI & Publish](https://github.com/onekyuu/seele-starter/actions/workflows/deploy.yml/badge.svg)](https://github.com/onekyuu/seele-starter/actions/workflows/deploy.yml)
[![npm version](https://img.shields.io/npm/v/seele-starter.svg)](https://www.npmjs.com/package/seele-starter)
[![npm downloads](https://img.shields.io/npm/dm/seele-starter.svg)](https://www.npmjs.com/package/seele-starter)
[![license](https://img.shields.io/npm/l/seele-starter.svg)](https://github.com/onekyuu/seele-starter/blob/main/package.json)

![demo](https://raw.githubusercontent.com/onekyuu/seele-starter/main/assets/demo.gif)

---

An interactive React project scaffold CLI supporting Vite / Next.js with on-demand UI library and data fetching combinations.

## Quick Start

No installation required — run directly with your package manager:

```bash
# npm
npx seele-starter

# pnpm
pnpm dlx seele-starter

# yarn
yarn dlx seele-starter
```

Follow the interactive prompts to complete configuration. The scaffold will generate your project, initialise a git repository, update dependencies to latest, and optionally install them.

## CLI Options

| Step | Prompt | Options | Default |
|------|--------|---------|---------|
| Language | Select your language | English / 中文 / 日本語 | — |
| Project name | Project Name | Any valid directory name (no spaces) | `my-seele-app` |
| Build tool | Select Build Tool | Vite / Next.js | Vite |
| Package manager | Select Package Manager | npm / yarn / pnpm | — |
| TypeScript | Use TypeScript? | Yes / No | Yes |
| Data fetching | Selecting a Data Request Solution | TanStack Query / SWR / None | TanStack Query |
| HTTP client | Select HTTP client | Fetch / Axios / **Custom** | Fetch |
| CSS solution | Select CSS Solution | Tailwind CSS / Sass / Less / Plain CSS | Tailwind CSS |
| UI library | Select UI Library | Ant Design / Material-UI / shadcn/ui / **Custom** / None | None |
| Add-ons | Select Add-ons to include | Any configured custom add-ons | — |
| Inspector | Add Click-to-Component Inspector? | Yes / No | Yes (Vite only) |
| Install deps | Install dependencies after generation? | Yes / No | Yes |

> **Inspector** is only available for Vite. Next.js does not support this feature.  
> **HTTP client** is only shown when a data fetching solution other than "None" is selected.  
> **shadcn/ui** requires Tailwind CSS to be selected as the CSS solution.

## Supported Combinations

### Build Tool

| Build Tool | TypeScript | JavaScript |
|-----------|-----------|------------|
| Vite | ✅ | ✅ |
| Next.js | ✅ | ✅ |

### CSS Solution

| CSS Solution | Vite | Next.js |
|-------------|------|---------|
| Tailwind CSS | ✅ | ✅ |
| Sass | ✅ | ✅ |
| Less | ✅ | ✅ |
| Plain CSS | ✅ | ✅ |

### UI Library

| UI Library | Vite | Next.js | Requires |
|-----------|------|---------|---------|
| Ant Design | ✅ | ✅ | — |
| Material-UI | ✅ | ✅ | — |
| shadcn/ui | ✅ | ✅ | Tailwind CSS |
| **Custom** | ✅ | ✅ | Via config or TUI |
| None | ✅ | ✅ | — |

### Data Fetching

| Solution | HTTP Client | Vite | Next.js |
|---------|------------|------|---------|
| TanStack Query | Fetch / Axios / Custom | ✅ | ✅ |
| SWR | Fetch / Axios / Custom | ✅ | ✅ |
| None | — | ✅ | ✅ |

### HTTP Client

| HTTP Client | Vite | Next.js |
|-------------|------|---------|
| Fetch | ✅ | ✅ |
| Axios | ✅ | ✅ |
| **Custom** | ✅ | ✅ |

---

## Generated Project Structure

Every generated project includes a `src/providers.tsx` (or `.jsx`) file that composes all selected React providers in the correct nesting order:

```
QueryClientProvider / SWRConfig   ← data-fetching (outermost)
  └── ConfigProvider / ThemeProvider  ← UI library
        └── {children}
```

This means **any combination of data-fetching + UI library works correctly out of the box** — no manual provider wiring required.

For Next.js + Ant Design, `AntdRegistry` is placed at the server-component level in `layout.tsx` for correct SSR style flushing, while `ConfigProvider` lives in the client-side `providers.tsx`.

---

## CLI Commands

Beyond the main `init` flow, `seele-starter` provides management commands:

### Template Commands

```bash
# Add a custom template to your config
seele-starter template add

# List all cached remote templates
seele-starter template list

# Update a cached remote template to latest
seele-starter template update [name]

# Remove a cached remote template
seele-starter template remove <name>
```

### Cache Commands

```bash
# Clean all cached remote templates
seele-starter cache clean
```

---

## Custom Templates

You can add your own templates (UI libraries, HTTP clients, add-ons) to appear in the CLI:

- **Via TUI during init**: When prompted, select the **Custom** option to add a template interactively
- **Via standalone command**: Run `seele-starter template add` at any time
- **Via Config File**: Edit `~/.seele-starter/config.json` manually

### Quick Example

```json
{
  "version": "1.0.0",
  "customTemplates": {
    "ui": [
      {
        "value": "my-ui",
        "label": "My UI Library",
        "path": "~/templates/my-ui"
      }
    ]
  }
}
```

### Features

| Feature | Description |
|---------|-------------|
| **Local path** | Use `path` field with a local template directory |
| **Remote git** | Use `source` field to fetch from git repositories (cached at `~/.seele-starter/cache/`) |
| **Priority** | Use `priority` field to control display order |
| **Icons** | Use `icon` field (emoji or unicode) for visual identification |

### Learn More

For complete configuration documentation (template structure, merge rules, CLI commands), see:

- [English](./docs/config/README.md)
