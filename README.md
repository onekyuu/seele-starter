# Seele Starter

**English | [中文](docs/README.zh.md) | [日本語](docs/README.ja.md)**

![demo](./assets/demo.gif)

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
| UI library | Select UI Library | Tailwind CSS / Ant Design / Material-UI / shadcn/ui / None | Tailwind CSS |
| Inspector | Add Click-to-Component Inspector? | Yes / No | Yes (Vite only) |
| Install deps | Install dependencies after generation? | Yes / No | Yes |

> **Inspector** is only available for Vite. Next.js does not support this feature.  
> **HTTP client** is only shown when a data fetching solution other than "None" is selected.

## Supported Combinations

### Build Tool

| Build Tool | TypeScript | JavaScript |
|-----------|-----------|------------|
| Vite | ✅ | ✅ |
| Next.js | ✅ | ✅ |

### UI Library

| UI Library | Vite | Next.js |
|-----------|------|---------|
| Tailwind CSS | ✅ | ✅ |
| Ant Design | ✅ | ✅ |
| Material-UI | ✅ | — |
| shadcn/ui | ✅ | — |
| None | ✅ | ✅ |

### Data Fetching

| Solution | HTTP Client | Vite | Next.js |
|---------|------------|------|---------|
| TanStack Query | Fetch / Axios | ✅ | ✅ |
| SWR | Fetch | ✅ | — |
| None | — | ✅ | ✅ |
