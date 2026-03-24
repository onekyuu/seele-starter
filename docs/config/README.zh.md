# 自定义模板配置指南

本文档面向希望将**团队内部或第三方 UI/HTTP 库**集成到 `seele-starter` CLI 流程中的用户。通过在本地创建一个配置文件，即可让 CLI 的交互选项中出现你自己的模板。

---

## 配置文件位置

```
~/.Seele-starter/config.json
```

- 该文件**对当前系统用户全局生效**，对所有使用 `seele-starter` 创建的项目均适用。
- 文件不存在时，CLI 静默使用内置默认配置，不会报错。

---

## 快速开始

最简配置示例——在 UI 库选项中添加一个自定义选项：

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

创建好该文件后，下次运行 `npx seele-starter` 时，UI 库选择步骤中将出现 "My UI Library" 选项。

---

## 完整配置格式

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

### 顶层字段

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `version` | `string` | **是** | 配置版本号，当前填写 `"1.0.0"` |
| `customTemplates` | `object` | **是** | 自定义模板配置，至少需要声明该对象（可为空） |
| `settings` | `object` | 否 | 行为设置，见下方说明 |

---

## customTemplates 字段

### TemplateItem 模板项格式

`ui`、`httpClient`、`addons` 三个数组中的每一项均遵循以下格式：

| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| `value` | `string` | **是** | 选项的唯一标识符（程序内部使用） |
| `label` | `string` | **是** | 显示在 CLI 菜单中的名称 |
| `hint` | `string` | 否 | 选项右侧的灰色提示文字 |
| `path` | `string` | **是**（与 `source` 二选一） | 模板目录的路径，支持 `~` 和绝对路径 |
| `source` | `object` | 否（与 `path` 二选一） | 远程模板源（见远程模板章节） |
| `icon` | `string` | 否 | 显示在 label 前的图标（emoji 或 unicode 符号） |
| `docs` | `string` | 否 | 模板的文档链接，生成完成后展示给用户 |
| `priority` | `number` | 否 | 排序优先级，数值越大越靠前，默认为 `0` |

**示例：**

```json
{
  "value": "my-ui",
  "label": "My UI Library",
  "hint": "企业内部组件库",
  "path": "~/templates/my-ui",
  "icon": "🎨",
  "docs": "https://my-ui.example.com/docs",
  "priority": 10
}
```

---

### 远程模板

除了本地 `path`，还可以使用 `source` 从 git 仓库获取模板：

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

| Source 字段 | 类型 | 必填 | 说明 |
|-------------|------|------|------|
| `type` | `"git"` | **是** | 源类型，目前仅支持 `"git"` |
| `url` | `string` | **是** | Git 仓库 URL |
| `branch` | `string` | 否 | 使用的分支，默认为 `main` |
| `tag` | `string` | 否 | 使用的特定标签（与 `branch` 互斥） |
| `subdirectory` | `string` | 否 | 仓库内作为模板的子目录 |

远程模板首次获取后会缓存在本地。使用 CLI 命令管理缓存的模板：
- `seele-starter template list` — 列出已缓存的模板
- `seele-starter template update [name]` — 更新已缓存的模板
- `seele-starter template remove <name>` — 删除已缓存的模板
- `seele-starter cache clean` — 清除所有缓存的模板

---

### customTemplates.ui — 自定义 UI 库

自定义 UI 选项会插入到**内置 UI 选项之后、None 之前**，按 `priority` 降序排列。

**CLI 菜单示意：**

```
◆ Select UI Library
│  ● Tailwind CSS
│  ○ Ant Design
│  ○ Material-UI
│  ○ shadcn/ui
│  ○ My UI Library   ← 自定义，排在内置选项之后
│  ○ None           ← 始终保持在最后
```

---

### customTemplates.httpClient — 自定义 HTTP 客户端

自定义 HTTP 客户端选项会**追加到内置选项（Fetch / Axios）之后**，按 `priority` 降序排列。

> HTTP 客户端步骤仅在用户选择了数据请求方案（TanStack Query / SWR）时才会出现。

---

### customTemplates.addons — 自定义 Addon

Addon 为多选菜单。自定义 addon 会**全量展示**在 addon 选择步骤中，按 `priority` 降序排列（无排序时按配置文件中的顺序显示）。

---

## settings 字段

| 字段 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `checkUpdates` | `boolean` | — | 是否在启动时检查 CLI 更新 |
| `autoMerge.dependencies` | `boolean` | — | 是否自动合并模板的 `dependencies` / `devDependencies` |
| `autoMerge.scripts` | `boolean` | — | 是否自动合并模板的 `scripts` 字段 |
| `autoMerge.configs` | `boolean` | — | 是否自动合并模板的其他配置文件 |
| `conflictStrategy` | `"prompt" \| "overwrite" \| "cancel"` | — | 文件冲突时的处理策略 |

### conflictStrategy 说明

| 值 | 行为 |
|---|---|
| `"prompt"` | 遇到冲突时逐一询问用户如何处理 |
| `"overwrite"` | 自动覆盖已存在的文件，不询问 |
| `"cancel"` | 遇到冲突立即终止生成流程 |

---

## 模板目录结构

每个自定义模板对应一个本地目录，`path` 字段指向该目录。目录结构如下：

```
~/templates/my-ui/
├── template.json          # 可选，模板元信息
├── package.json.partial   # 推荐，声明需要合并的依赖和脚本
├── src/
│   └── ...               # 需要复制的源文件
└── public/
    └── ...
```

---

### template.json（可选）

`template.json` 是模板元信息文件，所有字段均为可选。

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

| 字段 | 类型 | 说明 |
|---|---|---|
| `name` | `string` | 模板名称 |
| `version` | `string` | 模板版本 |
| `type` | `string` | 模板类型（如 `"ui"`、`"httpClient"`、`"addon"`） |
| `requiresTypeScript` | `boolean` | 是否需要 TypeScript。若用户选择了 JS 项目，CLI 会输出 `▲ warn` 提示，但不阻止生成 |
| `files.copy` | `string[]` | 需要复制到目标项目的文件/目录列表 |
| `files.ignore` | `string[]` | 排除不需要复制的文件/目录 |
| `hooks.postGenerate` | `string` | 模板应用后执行的 shell 命令 |

> **TypeScript 兼容提示**：若模板声明 `"requiresTypeScript": true`，而用户选择了 JavaScript 项目，CLI 会在生成时输出如下提示，但仍继续生成：
>
> ```
> ▲  warn  Custom template "my-ui" requires TypeScript, but the project is configured for JavaScript.
> ```

---

### package.json.partial（推荐）

`package.json.partial` 只包含需要**合并**到目标项目 `package.json` 的字段，不需要是完整的 `package.json`。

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

**合并规则：**

- `dependencies` / `devDependencies`：直接合并，若有版本冲突，**模板中的版本会覆盖已有版本**。
- `scripts`：合并时，若 key 已存在于目标 `package.json`，**保留原有值，不覆盖**。

---

## 文件合并优先级

当多个模板（内置 + 自定义）同时应用时，文件内容按以下优先级合并（数字越大优先级越高）：

```
1. base（基础模板）
2. 内置 UI 模板
3. 内置 data-fetching 模板
4. 用户自定义模板（最高优先级）
```

用户自定义模板的内容会覆盖同路径的内置模板文件。

---

## 错误处理

| 情形 | 行为 |
|---|---|
| 配置文件不存在 | 静默使用内置默认配置，CLI 正常运行 |
| JSON 格式错误（语法问题） | 输出 `▲ warn` 提示 + 使用内置默认配置 |
| Zod 校验失败（字段类型/必填项错误） | 输出 `▲ warn` 并列出具体问题字段 + 使用内置默认配置 |
| 单个模板的 `path` 不存在 | 输出 `▲ warn` 跳过该模板，其他模板正常加载 |
| 远程模板获取失败 | 输出 `▲ warn` 跳过该模板，如有缓存则使用缓存版本 |

**示例警告输出：**

```
▲  warn  配置文件解析失败（JSON 格式错误）：
         ~/.Seele-starter/config.json
         使用内置默认配置。
```

```
▲  warn  Custom Template "my-ui" (ui) path does not exist
```

```
▲  warn  Failed to fetch remote template "my-remote-ui" (ui): connection timeout
```

---

## 路径支持

`path` 字段支持以下两种形式：

| 形式 | 示例 |
|---|---|
| `~` 开头（home 目录） | `~/templates/my-ui` |
| 绝对路径 | `/opt/company/templates/my-ui` |

不支持相对路径（如 `./templates/my-ui`）。

---

## 完整示例

以下是一个企业内部使用场景的完整配置示例：

```json
{
  "version": "1.0.0",
  "customTemplates": {
    "ui": [
      {
        "value": "acme-design",
        "label": "Acme Design System",
        "hint": "公司内部组件库 v3",
        "path": "~/company/templates/acme-design",
        "icon": "🏢",
        "priority": 10
      },
      {
        "value": "acme-mobile",
        "label": "Acme Mobile UI",
        "hint": "适配移动端的组件库",
        "path": "/opt/company/templates/acme-mobile",
        "icon": "📱",
        "priority": 5
      }
    ],
    "httpClient": [
      {
        "value": "acme-request",
        "label": "Acme Request",
        "hint": "封装了鉴权和错误处理的内部请求库",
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
        "hint": "内部埋点 SDK",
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
