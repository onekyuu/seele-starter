# Seele Starter

**English | [中文](docs/README.zh.md) | [日本語](docs/README.ja.md)**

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

Follow the interactive prompts to complete configuration. The scaffold will generate your project and optionally install dependencies.

## CLI Options

| Step | Prompt | Options | Default |
|------|--------|---------|---------|
| Language | Select your language | English / 中文 / 日本語 | — |
| Project name | Project Name | Any valid directory name (no spaces) | `my-seele-app` |
| Build tool | Select Build Tool | Vite / Next.js | Vite |
| Package manager | Select Package Manager | npm / yarn / pnpm | — |
| TypeScript | Use TypeScript? | Yes / No | Yes |
| Data fetching | Selecting a Data Request Solution | TanStack Query / SWR / None | TanStack Query |
| HTTP client | Select HTTP client | Fetch / Axios | Fetch |
| CSS solution | Select CSS Solution | Tailwind CSS / Sass / Less / Plain CSS | Tailwind CSS |
| UI library | Select UI Library | Ant Design / Material-UI / shadcn/ui / **Custom** / None | None |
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
| TanStack Query | Fetch / Axios | ✅ | ✅ |
| SWR | Fetch | ✅ | ✅ |
| None | — | ✅ | ✅ |

### HTTP Client

| HTTP Client | Vite | Next.js |
|-------------|------|---------|
| Fetch | ✅ | ✅ |
| Axios | ✅ | ✅ |
| **Custom** | ✅ | ✅ |

---

## Custom Templates

You can add your own templates (UI libraries, HTTP clients, addons) to appear in the CLI:

- **Via TUI**: When prompted, select the **Custom** option to add templates interactively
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
| **Local path** | Use `path` field with local template directory |
| **Remote git** | Use `source` field to fetch from git repositories (cached at `~/.seele-starter/cache/`) |
| **Priority** | Use `priority` field to control display order |
| **Icons** | Use `icon` field (emoji or unicode) for visual identification |

### Learn More

For complete configuration documentation (template structure, merge rules, CLI commands), see:

- [English](./docs/config/README.md)
