# Seele Starter

**[English](../README.md) | [中文](README.zh.md) | 日本語**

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

インタラクティブなプロンプトに従って設定を完了すると、プロジェクトが自動生成され、必要に応じて依存関係もインストールされます。

## CLI オプション説明

| ステップ | プロンプト | 選択肢 | デフォルト |
|---------|-----------|--------|-----------|
| 言語 | Select your language | English / 中文 / 日本語 | — |
| プロジェクト名 | Project Name | 半角スペースを含まない任意のディレクトリ名 | `my-seele-app` |
| ビルドツール | Select Build Tool | Vite / Next.js | Vite |
| パッケージマネージャー | Select Package Manager | npm / yarn / pnpm | — |
| TypeScript | Use TypeScript? | Yes / No | Yes |
| データリクエスト | Selecting a Data Request Solution | TanStack Query / SWR / なし | TanStack Query |
| HTTP クライアント | Select HTTP client | Fetch / Axios | Fetch |
| CSS スキーム | Select CSS Solution | Tailwind CSS / Sass / Less / ネイティブ CSS | Tailwind CSS |
| UI ライブラリ | Select UI Library | Ant Design / Material-UI / shadcn/ui / なし | なし |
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
| なし | ✅ | ✅ | — |

### データリクエスト

| 方式 | HTTP クライアント | Vite | Next.js |
|-----|----------------|------|---------|
| TanStack Query | Fetch / Axios | ✅ | ✅ |
| SWR | Fetch | ✅ | ✅ |
| なし | — | ✅ | ✅ |

### HTTP クライアント

| HTTP クライアント | Vite | Next.js |
|-----------------|------|---------|
| Fetch | ✅ | ✅ |
| Axios | ✅ | ✅ |
