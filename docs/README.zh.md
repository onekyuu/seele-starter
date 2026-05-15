# Seele Starter

**[English](../README.md) | 中文 | [日本語](README.ja.md)**

[![CI & Publish](https://github.com/onekyuu/seele-starter/actions/workflows/deploy.yml/badge.svg)](https://github.com/onekyuu/seele-starter/actions/workflows/deploy.yml)
[![npm version](https://img.shields.io/npm/v/seele-starter.svg)](https://www.npmjs.com/package/seele-starter)
[![npm downloads](https://img.shields.io/npm/dm/seele-starter.svg)](https://www.npmjs.com/package/seele-starter)
[![license](https://img.shields.io/npm/l/seele-starter.svg)](https://github.com/onekyuu/seele-starter/blob/main/package.json)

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

按照交互式提示完成配置后，脚手架会自动生成项目、初始化 git 仓库并（可选）安装依赖。

## CLI 交互选项说明

| 步骤 | 选项 | 可选值 | 默认值 |
|------|------|--------|--------|
| 语言 | Select your language | English / 中文 / 日本語 | — |
| 项目名称 | Project Name | 任意合法目录名（不含空格） | `my-seele-app` |
| 构建工具 | Select Build Tool | Vite / Next.js | Vite |
| 包管理器 | Select Package Manager | npm / yarn / pnpm | — |
| TypeScript | Use TypeScript? | Yes / No | Yes |
| 数据请求 | Selecting a Data Request Solution | TanStack Query / SWR / 不使用 | TanStack Query |
| HTTP 客户端 | Select HTTP client | Fetch / Axios / **自定义** / 不使用 | Fetch |
| CSS 方案 | Select CSS Solution | Tailwind CSS / Sass / Less / 原生 CSS | Tailwind CSS |
| UI 库 | Select UI Library | Ant Design / Material-UI / shadcn/ui / **自定义** / 不使用 | 不使用 |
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
| **自定义** | ✅ | ✅ | 通过配置文件或 TUI |
| 不使用 | ✅ | ✅ | — |

### 数据请求

| 方案 | HTTP 客户端 | Vite | Next.js |
|------|------------|------|---------|
| TanStack Query | Fetch / Axios | ✅ | ✅ |
| SWR | Fetch / Axios | ✅ | ✅ |
| 不使用 | — | ✅ | ✅ |

### HTTP 客户端

| HTTP 客户端 | Vite | Next.js |
|------------|------|---------|
| Fetch | ✅ | ✅ |
| Axios | ✅ | ✅ |
| **自定义** | ✅ | ✅ |

---

## 自定义模板

你可以通过以下方式添加自己的模板（UI 库、HTTP 客户端、插件）：

- **通过 TUI**：在交互式提示中选择 **自定义** 选项添加模板
- **通过独立命令**：运行 `seele-starter template add` 直接添加模板，无需新建项目
- **通过配置文件**：手动编辑 `~/.seele-starter/config.json`

### 快速示例

```json
{
  "version": "1.0.0",
  "customTemplates": {
    "ui": [
      {
        "value": "my-ui",
        "label": "我的 UI 库",
        "path": "~/templates/my-ui"
      }
    ]
  }
}
```

### 功能特性

| 功能 | 说明 |
|------|------|
| **本地路径** | 使用 `path` 字段指定本地模板目录 |
| **远程 Git** | 使用 `source` 字段从 Git 仓库获取模板（缓存至 `~/.seele-starter/cache/`） |
| **优先级** | 使用 `priority` 字段控制显示顺序 |
| **图标** | 使用 `icon` 字段（emoji 或 unicode 符号）进行视觉标识 |

### 了解更多

完整的配置文档（模板结构、合并规则、CLI 命令），请参阅：

- [中文](./config/README.zh.md)

---

## CLI 管理命令

除了生成项目外，还提供以下管理命令：

```bash
# 添加自定义模板到配置
seele-starter template add

# 列出已缓存的远程模板
seele-starter template list

# 更新已缓存的远程模板
seele-starter template update [name]

# 删除已缓存的远程模板
seele-starter template remove <name>

# 清空所有远程模板缓存
seele-starter cache clean
```
