# Seele Starter

**[English](../README.md) | [中文](README.zh.md) | 日本語**

[![CI & Publish](https://github.com/onekyuu/seele-starter/actions/workflows/deploy.yml/badge.svg)](https://github.com/onekyuu/seele-starter/actions/workflows/deploy.yml)
[![npm version](https://img.shields.io/npm/v/seele-starter.svg)](https://www.npmjs.com/package/seele-starter)
[![npm downloads](https://img.shields.io/npm/dm/seele-starter.svg)](https://www.npmjs.com/package/seele-starter)
[![license](https://img.shields.io/npm/l/seele-starter.svg)](https://github.com/onekyuu/seele-starter/blob/main/package.json)

![demo](https://github.com/onekyuu/seele-starter/blob/main/assets/demo.gif?raw=true)

---

Vite / Next.js をサポートするインタラクティブな React プロジェクトスキャフォールド CLI です。UI ライブラリとデータリクエスト方式をニーズに応じて組み合わせることができます。

## クイックスタート

インストール不要で、パッケージマネージャーから直接実行できます：

```bash
# npm
npx seele-starter

# pnpm
pnpm dlx seele-starter

# yarn
yarn dlx seele-starter
```

インタラクティブなプロンプトに従って設定を完了すると、プロジェクトが自動生成され、git リポジトリが初期化され、必要に応じて依存関係もインストールされます。

## CLI オプション説明

| ステップ | プロンプト | 選択肢 | デフォルト |
|---------|-----------|--------|-----------|
| 言語 | Select your language | English / 中文 / 日本語 | — |
| プロジェクト名 | Project Name | 半角スペースを含まない任意のディレクトリ名 | `my-seele-app` |
| ビルドツール | Select Build Tool | Vite / Next.js | Vite |
| パッケージマネージャー | Select Package Manager | npm / yarn / pnpm | — |
| TypeScript | Use TypeScript? | Yes / No | Yes |
| データリクエスト | Selecting a Data Request Solution | TanStack Query / SWR / なし | TanStack Query |
| HTTP クライアント | Select HTTP client | Fetch / Axios / **カスタム** / なし | Fetch |
| CSS スキーム | Select CSS Solution | Tailwind CSS / Sass / Less / ネイティブ CSS | Tailwind CSS |
| UI ライブラリ | Select UI Library | Ant Design / Material-UI / shadcn/ui / **カスタム** / なし | なし |
| アドオン | Select Add-ons to include | 設定済みカスタムアドオン | — |
| Inspector | Add Click-to-Component Inspector? | Yes / No | Yes（Vite のみ）|
| 依存関係のインストール | Install dependencies after generation? | Yes / No | Yes |

> **Inspector** は Vite を選択した場合のみ表示されます。Next.js はこの機能をサポートしていません。  
> **HTTP クライアント** はデータリクエスト方式が「なし」以外の場合のみ表示されます。  
> **shadcn/ui** は CSS スキームに Tailwind CSS を選択する必要があります。

## サポートされている技術の組み合わせ

### ビルドツール

| ビルドツール | TypeScript | JavaScript |
|------------|-----------|------------|
| Vite | ✅ | ✅ |
| Next.js | ✅ | ✅ |

### CSS スキーム

| CSS スキーム | Vite | Next.js |
|------------|------|---------|
| Tailwind CSS | ✅ | ✅ |
| Sass | ✅ | ✅ |
| Less | ✅ | ✅ |
| ネイティブ CSS | ✅ | ✅ |

### UI ライブラリ

| UI ライブラリ | Vite | Next.js | 条件 |
|-------------|------|---------|------|
| Ant Design | ✅ | ✅ | — |
| Material-UI | ✅ | ✅ | — |
| shadcn/ui | ✅ | ✅ | Tailwind CSS |
| **カスタム** | ✅ | ✅ | 設定ファイルまたは TUI |
| なし | ✅ | ✅ | — |

### データリクエスト

| 方式 | HTTP クライアント | Vite | Next.js |
|-----|----------------|------|---------|
| TanStack Query | Fetch / Axios | ✅ | ✅ |
| SWR | Fetch / Axios | ✅ | ✅ |
| なし | — | ✅ | ✅ |

### HTTP クライアント

| HTTP クライアント | Vite | Next.js |
|-----------------|------|---------|
| Fetch | ✅ | ✅ |
| Axios | ✅ | ✅ |
| **カスタム** | ✅ | ✅ |

---

## カスタムテンプレート

独自のテンプレート（UI ライブラリ、HTTP クライアント、アドオン）を CLI に追加できます：

- **TUI 経由（init 中）**：インタラクティブなプロンプトで **カスタム** オプションを選択してテンプレートを追加
- **スタンドアロンコマンド経由**：`seele-starter template add` を実行（新規プロジェクト作成不要）
- **設定ファイル経由**：`~/.seele-starter/config.json` を手動で編集

### クイック例

```json
{
  "version": "1.0.0",
  "customTemplates": {
    "ui": [
      {
        "value": "my-ui",
        "label": "マイ UI ライブラリ",
        "path": "~/templates/my-ui"
      }
    ]
  }
}
```

### 機能特徴

| 機能 | 説明 |
|------|------|
| **ローカルパス** | `path` フィールドでローカルテンプレートディレクトリを指定 |
| **リモート Git** | `source` フィールドで Git リポジトリからテンプレートを取得（`~/.seele-starter/cache/` にキャッシュ） |
| **優先度** | `priority` フィールドで表示順序を制御 |
| **アイコン** | `icon` フィールド（emoji または unicode シンボル）で視覚的に識別 |

### 詳しく見る

完全な設定ドキュメント（テンプレート構造、マージルール、CLI コマンド）は以下を参照：

- [日本語](./config/README.ja.md)

---

## CLI 管理コマンド

プロジェクト生成以外にも、以下の管理コマンドが利用できます：

```bash
# カスタムテンプレートを設定に追加
seele-starter template add

# キャッシュ済みリモートテンプレートを一覧表示
seele-starter template list

# キャッシュ済みリモートテンプレートを更新
seele-starter template update [name]

# キャッシュ済みリモートテンプレートを削除
seele-starter template remove <name>

# すべてのリモートテンプレートキャッシュをクリーン
seele-starter cache clean
```
