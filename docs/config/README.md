# Custom Template Configuration Guide

> For a quick overview of all CLI commands, see the [CLI Commands](#cli-commands) section.

This guide is for users who want to integrate **internal team or third-party UI/HTTP libraries** into the `seele-starter` CLI workflow. By creating a local configuration file, your own templates will appear in the CLI interactive options.

---

## Config File Location

```
~/.seele-starter/config.json
```

- This file is **globally effective for the current system user** and applies to all projects created with `seele-starter`.
- If the file does not exist, the CLI silently uses built-in default configuration without error.

---

## Quick Start

Minimal configuration example — adding a custom option to the UI library selection:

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

After creating this file, running `npx seele-starter` will show "My UI Library" in the UI library selection step.

---

## Full Configuration Format

```json
{
  "version": "1.0.0",
  "customTemplates": {
    "ui": [ /* TemplateItem[] */ ],
    "httpClient": [ /* TemplateItem[] */ ],
    "addons": [ /* TemplateItem[] */ ]
  },
  "settings": {
    "checkUpdates": true,
    "autoMerge": {
      "dependencies": true,
      "scripts": true,
      "configs": true
    },
    "conflictStrategy": "prompt"
  }
}
```

### Top-level Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `version` | `string` | **Yes** | Config version, currently use `"1.0.0"` |
| `customTemplates` | `object` | **Yes** | Custom template configuration, at least declare this object (can be empty) |
| `settings` | `object` | No | Behavior settings, see below |

---

## customTemplates Fields

### TemplateItem Format

Each item in `ui`, `httpClient`, and `addons` arrays follows this format:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `value` | `string` | **Yes** | Unique identifier for the option (used internally by the program) |
| `label` | `string` | **Yes** | Name displayed in CLI menu |
| `hint` | `string` | No | Gray hint text displayed to the right of the option |
| `path` | `string` | **Yes** | Path to the template directory, supports `~` and absolute paths |
| `source` | `object` | No | Remote template source (see Remote Templates section) |
| `icon` | `string` | No | Icon displayed before label (emoji or unicode symbol) |
| `docs` | `string` | No | Template documentation link, shown to user after generation |
| `priority` | `number` | No | Sort priority, higher values come first, default is `0` |

**Example:**

```json
{
  "value": "my-ui",
  "label": "My UI Library",
  "hint": "Internal component library",
  "path": "~/templates/my-ui",
  "icon": "🎨",
  "docs": "https://my-ui.example.com/docs",
  "priority": 10
}
```

---

### Remote Templates

Instead of local `path`, you can use `source` to fetch templates from git repositories:

```json
{
  "value": "my-remote-ui",
  "label": "My Remote UI",
  "source": {
    "type": "git",
    "url": "https://github.com/company/my-ui-template.git",
    "branch": "main",
    "subdirectory": "templates/my-ui"
  }
}
```

| Source Field | Type | Required | Description |
|-------------|------|----------|-------------|
| `type` | `"git"` | **Yes** | Source type, currently only `"git"` is supported |
| `url` | `string` | **Yes** | Git repository URL |
| `branch` | `string` | No | Branch to use, defaults to `main` |
| `tag` | `string` | No | Specific tag to use (mutually exclusive with `branch`) |
| `subdirectory` | `string` | No | Subdirectory within the repository to use as template |

Remote templates are cached locally after first fetch. Use CLI commands to manage cached templates:
- `seele-starter template add` — add a new custom template interactively
- `seele-starter template list` — list cached templates
- `seele-starter template update [name]` — update cached templates
- `seele-starter template remove <name>` — remove cached template
- `seele-starter cache clean` — clean all cached templates

---

### customTemplates.ui — Custom UI Library

Custom UI options are inserted **after built-in UI options and before None**, sorted by `priority` descending.

**CLI menu示意:**

```
◆ Select UI Library
│  ● Tailwind CSS
│  ○ Ant Design
│  ○ Material-UI
│  ○ shadcn/ui
│  ○ My UI Library   ← Custom, after built-in options
│  ○ None           ← Always at the end
```

---

### customTemplates.httpClient — Custom HTTP Client

Custom HTTP client options are **appended after built-in options (Fetch / Axios)**, sorted by `priority` descending.

> HTTP client step only appears when user selects a data fetching solution (TanStack Query / SWR).

---

### customTemplates.addons — Custom Addon

Addon is a multi-select menu. Custom addons are **fully displayed** in the addon selection step, sorted by `priority` descending (without sorting, displayed in config file order).

---

## settings Fields

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `checkUpdates` | `boolean` | — | Whether to check for CLI updates on startup |
| `autoMerge.dependencies` | `boolean` | — | Whether to auto-merge template's `dependencies` / `devDependencies` |
| `autoMerge.scripts` | `boolean` | — | Whether to auto-merge template's `scripts` field |
| `autoMerge.configs` | `boolean` | — | Whether to auto-merge template's other config files |
| `conflictStrategy` | `"prompt" \| "overwrite" \| "cancel"` | — | Strategy when file conflicts occur |

### conflictStrategy Description

| Value | Behavior |
|-------|----------|
| `"prompt"` | Ask user how to handle each conflict |
| `"overwrite"` | Automatically overwrite existing files without asking |
| `"cancel"` | Immediately terminate generation on conflict |

---

## Template Directory Structure

Each custom template corresponds to a local directory, specified by the `path` field. Directory structure:

```
~/templates/my-ui/
├── template.json          # Optional, template metadata
├── package.json.partial   # Recommended, declare dependencies and scripts to merge
├── src/
│   └── ...               # Source files to copy
└── public/
    └── ...
```

---

### template.json (Optional)

`template.json` is the template metadata file, all fields are optional.

```json
{
  "name": "my-ui-template",
  "version": "1.0.0",
  "type": "ui",
  "requiresTypeScript": false,
  "files": {
    "copy": ["src/", "public/"],
    "ignore": ["src/__tests__/", "*.test.ts"]
  },
  "hooks": {
    "postGenerate": "echo 'My UI template applied!'"
  }
}
```

| Field | Type | Description |
|-------|------|-------------|
| `name` | `string` | Template name |
| `version` | `string` | Template version |
| `type` | `string` | Template type (e.g. `"ui"`, `"httpClient"`, `"addon"`) |
| `requiresTypeScript` | `boolean` | Whether TypeScript is required. If user selects JS project, CLI outputs `▲ warn` but continues generation |
| `files.copy` | `string[]` | List of files/directories to copy to target project |
| `files.ignore` | `string[]` | Files/directories to exclude from copying |
| `hooks.postGenerate` | `string` | Shell command to execute after template is applied |

> **TypeScript Compatibility Note**: If template declares `"requiresTypeScript": true` but user selects JavaScript project, CLI outputs warning but continues:
>
> ```
> ▲  warn  Custom template "my-ui" requires TypeScript, but the project is configured for JavaScript.
> ```

---

### package.json.partial (Recommended)

`package.json.partial` only contains fields that need to be **merged** into the target project's `package.json`, not a complete `package.json`.

```json
{
  "dependencies": {
    "my-ui-lib": "^2.0.0"
  },
  "devDependencies": {
    "@types/my-ui-lib": "^2.0.0"
  },
  "scripts": {
    "gen:icons": "my-ui-cli gen-icons"
  }
}
```

**Merge Rules:**

- `dependencies` / `devDependencies`: Merged directly, if version conflict exists, **template version overwrites existing version**.
- `scripts`: During merge, if key already exists in target `package.json`, **original value is kept, not overwritten**.

---

## File Merge Priority

When multiple templates (built-in + custom) are applied simultaneously, file content is merged by priority (higher number = higher priority):

```
1. base (base template)
2. Built-in UI templates
3. Built-in data-fetching templates
4. User custom templates (highest priority)
```

User custom template content overwrites same-path built-in template files.

---

---

## CLI Commands

All template and cache management commands are available without starting a project init:

```bash
# Add a new custom template to your config interactively
seele-starter template add

# List all cached remote templates with source and date
seele-starter template list

# Re-fetch a cached remote template to get the latest version
seele-starter template update [name]

# Remove a cached remote template
seele-starter template remove <name>

# Clean all remote template caches at once
seele-starter cache clean
```

### `template add` details

`seele-starter template add` opens an interactive prompt to:
1. Select template category (UI library / HTTP client / Add-on)
2. Enter a unique identifier (`value`) and display name (`label`)
3. Choose source type — local path or remote git repository
4. For remote: enter repository URL and branch/tag
5. Save the entry to `~/.seele-starter/config.json`

The template will then appear in the relevant selection step the next time you run `npx seele-starter`.

---

## Generated Project: `src/providers.tsx`

Every generated project includes a `src/providers.tsx` (or `.jsx`) file that the generator builds by composing all selected providers. You do not need to wire up providers manually.

**Example — TanStack Query + Ant Design + Vite:**

```tsx
import type { ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/query-client'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider locale={zhCN}>
        {children}
      </ConfigProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
```

**Next.js specifics:**
- `'use client'` directive is added automatically when client-side providers are present
- `QueryClient` is created with `useState` (per-request isolation) instead of a module-level singleton
- For Ant Design + Next.js, `AntdRegistry` is placed in `layout.tsx` (server component) for SSR style flushing; `ConfigProvider` stays in `providers.tsx`

---

## Error Handling

| Scenario | Behavior |
|----------|----------|
| Config file does not exist | Silently uses built-in default config, CLI runs normally |
| JSON format error (syntax issue) | Outputs `▲ warn` + uses built-in default config |
| Zod validation failure (field type/required field error) | Outputs `▲ warn` with specific problem fields + uses built-in default config |
| Single template's `path` does not exist | Outputs `▲ warn` and skips that template, other templates load normally |
| Remote template fetch failure | Outputs `▲ warn` and skips that template, cached version used if available |

**Example Warning Output:**

```
▲  warn  Failed to parse config file (invalid JSON):
         ~/.seele-starter/config.json
         Using built-in defaults.
```

```
▲  warn  Custom Template "my-ui" (ui) path does not exist
```

```
▲  warn  Failed to fetch remote template "my-remote-ui" (ui): connection timeout
```

---

## Path Support

`path` field supports the following formats:

| Format | Example |
|--------|---------|
| Starting with `~` (home directory) | `~/templates/my-ui` |
| Absolute path | `/opt/company/templates/my-ui` |

Relative paths (e.g., `./templates/my-ui`) are not supported.

---

## Complete Example

The following is a complete configuration example for an enterprise internal use scenario:

```json
{
  "version": "1.0.0",
  "customTemplates": {
    "ui": [
      {
        "value": "acme-design",
        "label": "Acme Design System",
        "hint": "Internal component library v3",
        "path": "~/company/templates/acme-design",
        "icon": "🏢",
        "priority": 10
      },
      {
        "value": "acme-mobile",
        "label": "Acme Mobile UI",
        "hint": "Mobile-optimized component library",
        "path": "/opt/company/templates/acme-mobile",
        "icon": "📱",
        "priority": 5
      }
    ],
    "httpClient": [
      {
        "value": "acme-request",
        "label": "Acme Request",
        "hint": "Internal request lib with auth and error handling",
        "source": {
          "type": "git",
          "url": "https://github.com/company/acme-request.git",
          "branch": "main",
          "subdirectory": "templates"
        },
        "icon": "🔐"
      }
    ],
    "addons": [
      {
        "value": "acme-analytics",
        "label": "Acme Analytics",
        "hint": "Internal tracking SDK",
        "path": "~/company/templates/acme-analytics",
        "icon": "📊",
        "priority": 1
      }
    ]
  },
  "settings": {
    "checkUpdates": true,
    "autoMerge": {
      "dependencies": true,
      "scripts": false,
      "configs": true
    },
    "conflictStrategy": "prompt"
  }
}
```
