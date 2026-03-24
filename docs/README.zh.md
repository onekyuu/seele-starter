# Seele Starter

**[English](../README.md) | 中文 | [日本語](README.ja.md)**

![demo](https://raw.githubusercontent.com/onekyuu/seele-starter/main/assets/demo.gif)

---

一个交互式 React 项目脚手架 CLI，支持 Vite / Next.js，按需组合 UI 库与数据请求方案。

## 快速开始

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

## CLI 交互选项说明

| 步骤 | 选项 | 可选值 | 默认值 |
|------|------|--------|--------|
| 语言 | Select your language | English / 中文 / 日本語 | — |
| 项目名称 | Project Name | 任意合法目录名（不含空格） | `my-seele-app` |
| 构建工具 | Select Build Tool | Vite / Next.js | Vite |
| 包管理器 | Select Package Manager | npm / yarn / pnpm | — |
| TypeScript | Use TypeScript? | Yes / No | Yes |
| 数据请求 | Selecting a Data Request Solution | TanStack Query / SWR / 不使用 | TanStack Query |
| HTTP 客户端 | Select HTTP client | Fetch / Axios | Fetch |
| CSS 方案 | Select CSS Solution | Tailwind CSS / Sass / Less / 原生 CSS | Tailwind CSS |
| UI 库 | Select UI Library | Ant Design / Material-UI / shadcn/ui / 不使用 | 不使用 |
| Inspector | Add Click-to-Component Inspector? | Yes / No | Yes（仅 Vite）|
| 安装依赖 | Install dependencies after generation? | Yes / No | Yes |

> **Inspector** 选项仅在选择 Vite 时出现，Next.js 不支持此功能。  
> **HTTP 客户端** 选项仅在数据请求方案不为"不使用"时出现。  
> **shadcn/ui** 需要将 CSS 方案选为 Tailwind CSS。

## 支持的技术组合

### 构建工具

| 构建工具 | TypeScript | JavaScript |
|----------|-----------|------------|
| Vite | ✅ | ✅ |
| Next.js | ✅ | ✅ |

### CSS 方案

| CSS 方案 | Vite | Next.js |
|---------|------|---------|
| Tailwind CSS | ✅ | ✅ |
| Sass | ✅ | ✅ |
| Less | ✅ | ✅ |
| 原生 CSS | ✅ | ✅ |

### UI 库

| UI 库 | Vite | Next.js | 依赖条件 |
|-------|------|---------|---------|
| Ant Design | ✅ | ✅ | — |
| Material-UI | ✅ | ✅ | — |
| shadcn/ui | ✅ | ✅ | Tailwind CSS |
| 不使用 | ✅ | ✅ | — |

### 数据请求

| 方案 | HTTP 客户端 | Vite | Next.js |
|------|------------|------|---------|
| TanStack Query | Fetch / Axios | ✅ | ✅ |
| SWR | Fetch | ✅ | ✅ |
| 不使用 | — | ✅ | ✅ |

### HTTP 客户端

| HTTP 客户端 | Vite | Next.js |
|------------|------|---------|
| Fetch | ✅ | ✅ |
| Axios | ✅ | ✅ |
