# Seele Starter

**[English](#english) | [中文](#中文) | [日本語](#日本語)**

---

## English

An interactive React project scaffold CLI supporting Vite / Next.js with on-demand UI library and data fetching combinations.

### Quick Start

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

### CLI Options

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

### Supported Combinations

#### Build Tool

| Build Tool | TypeScript | JavaScript |
|-----------|-----------|------------|
| Vite | ✅ | ✅ |
| Next.js | ✅ | ✅ |

#### UI Library

| UI Library | Vite | Next.js |
|-----------|------|---------|
| Tailwind CSS | ✅ | ✅ |
| Ant Design | ✅ | ✅ |
| Material-UI | ✅ | — |
| shadcn/ui | ✅ | — |
| None | ✅ | ✅ |

#### Data Fetching

| Solution | HTTP Client | Vite | Next.js |
|---------|------------|------|---------|
| TanStack Query | Fetch / Axios | ✅ | ✅ |
| SWR | Fetch | ✅ | — |
| None | — | ✅ | ✅ |

---

## 中文

一个交互式 React 项目脚手架 CLI，支持 Vite / Next.js，按需组合 UI 库与数据请求方案。

### 快速开始

无需安装，直接通过包管理器执行：

```bash
# npm
npx seele-starter

# pnpm
pnpm dlx seele-starter

# yarn
yarn dlx seele-starter
```

按照交互式提示完成配置后，脚手架会自动生成项目并（可选）安装依赖。

### CLI 交互选项说明

| 步骤 | 选项 | 可选值 | 默认值 |
|------|------|--------|--------|
| 语言 | Select your language | English / 中文 / 日本語 | — |
| 项目名称 | Project Name | 任意合法目录名（不含空格） | `my-seele-app` |
| 构建工具 | Select Build Tool | Vite / Next.js | Vite |
| 包管理器 | Select Package Manager | npm / yarn / pnpm | — |
| TypeScript | Use TypeScript? | Yes / No | Yes |
| 数据请求 | Selecting a Data Request Solution | TanStack Query / SWR / 不使用 | TanStack Query |
| HTTP 客户端 | Select HTTP client | Fetch / Axios | Fetch |
| UI 库 | Select UI Library | Tailwind CSS / Ant Design / Material-UI / shadcn/ui / 不使用 | Tailwind CSS |
| Inspector | Add Click-to-Component Inspector? | Yes / No | Yes（仅 Vite）|
| 安装依赖 | Install dependencies after generation? | Yes / No | Yes |

> **Inspector** 选项仅在选择 Vite 时出现，Next.js 不支持此功能。  
> **HTTP 客户端** 选项仅在数据请求方案不为"不使用"时出现。

### 支持的技术组合

#### 构建工具

| 构建工具 | TypeScript | JavaScript |
|----------|-----------|------------|
| Vite | ✅ | ✅ |
| Next.js | ✅ | ✅ |

#### UI 库

| UI 库 | Vite | Next.js |
|-------|------|---------|
| Tailwind CSS | ✅ | ✅ |
| Ant Design | ✅ | ✅ |
| Material-UI | ✅ | — |
| shadcn/ui | ✅ | — |
| 不使用 | ✅ | ✅ |

#### 数据请求

| 方案 | HTTP 客户端 | Vite | Next.js |
|------|------------|------|---------|
| TanStack Query | Fetch / Axios | ✅ | ✅ |
| SWR | Fetch | ✅ | — |
| 不使用 | — | ✅ | ✅ |

---

## 日本語

Vite / Next.js をサポートするインタラクティブな React プロジェクトスキャフォールド CLI です。UI ライブラリとデータリクエスト方式をニーズに応じて組み合わせることができます。

### クイックスタート

インストール不要で、パッケージマネージャーから直接実行できます：

```bash
# npm
npx seele-starter

# pnpm
pnpm dlx seele-starter

# yarn
yarn dlx seele-starter
```

インタラクティブなプロンプトに従って設定を完了すると、プロジェクトが自動生成され、必要に応じて依存関係もインストールされます。

### CLI オプション説明

| ステップ | プロンプト | 選択肢 | デフォルト |
|---------|-----------|--------|-----------|
| 言語 | Select your language | English / 中文 / 日本語 | — |
| プロジェクト名 | Project Name | 半角スペースを含まない任意のディレクトリ名 | `my-seele-app` |
| ビルドツール | Select Build Tool | Vite / Next.js | Vite |
| パッケージマネージャー | Select Package Manager | npm / yarn / pnpm | — |
| TypeScript | Use TypeScript? | Yes / No | Yes |
| データリクエスト | Selecting a Data Request Solution | TanStack Query / SWR / なし | TanStack Query |
| HTTP クライアント | Select HTTP client | Fetch / Axios | Fetch |
| UI ライブラリ | Select UI Library | Tailwind CSS / Ant Design / Material-UI / shadcn/ui / なし | Tailwind CSS |
| Inspector | Add Click-to-Component Inspector? | Yes / No | Yes（Vite のみ）|
| 依存関係のインストール | Install dependencies after generation? | Yes / No | Yes |

> **Inspector** は Vite を選択した場合のみ表示されます。Next.js はこの機能をサポートしていません。  
> **HTTP クライアント** はデータリクエスト方式が「なし」以外の場合のみ表示されます。

### サポートされている技術の組み合わせ

#### ビルドツール

| ビルドツール | TypeScript | JavaScript |
|------------|-----------|------------|
| Vite | ✅ | ✅ |
| Next.js | ✅ | ✅ |

#### UI ライブラリ

| UI ライブラリ | Vite | Next.js |
|-------------|------|---------|
| Tailwind CSS | ✅ | ✅ |
| Ant Design | ✅ | ✅ |
| Material-UI | ✅ | — |
| shadcn/ui | ✅ | — |
| なし | ✅ | ✅ |

#### データリクエスト

| 方式 | HTTP クライアント | Vite | Next.js |
|-----|----------------|------|---------|
| TanStack Query | Fetch / Axios | ✅ | ✅ |
| SWR | Fetch | ✅ | — |
| なし | — | ✅ | ✅ |
