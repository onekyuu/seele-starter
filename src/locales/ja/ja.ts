import type { LocaleConfig } from "../types";

export const ja: LocaleConfig = {
  projectName: { message: "プロジェクト名:" },
  buildTool: {
    message: "ビルドツールを選択",
    vite: {
      hint: "超高速なビルド、モダンな開発体験",
    },
    nextjs: {
      hint: "Reactのフルスタックフレームワーク、組み込みのSSRとAPIルーティング",
    },
  },
  packageManager: { message: "パッケージマネージャーを選択" },
  useTS: { message: "TypeScriptを使用しますか?" },
  withInspector: {
    message: "クリックでコードにジャンプする機能を追加しますか?",
    active: "はい (推奨)",
    inactive: "いいえ",
  },
  dataFetching: {
    message: "データリクエストスキームの選択",
    tanstackQuery: {
      label: "TanStack Query (推奨)",
      hint: "完全な機能、エンタープライズグレード、複雑なシナリオに対応",
    },
    swr: {
      label: "SWR",
      hint: "軽量でシンプル、シンプルなAPIシナリオに適しています",
    },
    none: {
      label: "（手動設定）を使用しない",
    },
  },
  httpClient: {
    message: "HTTPクライアントの選択",
    fetch: {
      label: "Fetch (推奨)",
      hint: "ブラウザ内蔵、追加容量ゼロ",
    },
    axios: {
      label: "Axios",
      hint: "機能が強力で、インターセプターと進捗監視をサポートしています。",
    },
  },
  uiLibrary: {
    message: "UIライブラリの選択",
    tailwindcss: {
      label: "Tailwind CSS (推奨)",
      hint: "実用性を優先したCSSフレームワークで、非常に高いカスタマイズ性を提供します。",
    },
    antd: {
      label: "Ant Design",
      hint: "エンタープライズグレードのコンポーネントライブラリで、洗練されたデザイン規範を提供します。",
    },
    materialUI: {
      label: "Material-UI",
      hint: "Google Material Designの実装で、豊富なコンポーネントを提供します。",
    },
    shadcn: {
      label: "shadcn/ui",
      hint: "Radix UIをベースにしたTailwind CSSコンポーネントライブラリ",
    },
    none: {
      label: "（手動設定）を使用しない",
    },
  },
  overwrite: {
    message: "既に同名のプロジェクトが存在します。どうしますか？",
    overwrite: "上書きする",
    merge: "マージする",
    cancel: "キャンセル",
  },
  installDeps: {
    message: "依存関係をインストールしますか?",
    installing: "依存関係をインストールしています...",
    installed: "依存関係のインストールが完了しました！",
    failed:
      "依存関係のインストールに失敗しました。手動でインストールしてください。",
  },
  messages: {
    welcome: "🚀 Seele CLIへようこそ！",
    cancel: "操作がキャンセルされました",
    success: "√ 設定が完了しました！生成内容は以下の通りです：",
    nextSteps: "次のステップ:\n",
    generating: "プロジェクトを生成しています...",
    finished: "プロジェクトの生成が完了しました！",
  },
  error: {
    noName: "プロジェクト名を入力してください",
    projectNameSpaces: "プロジェクト名にスペースを含めることはできません",
  },
};
