import type { LocaleConfig } from "../types";

export const ja: LocaleConfig = {
  config: {
    templatePathNotExist: (value, type) =>
      `カスタムテンプレート "${value}"（${type}）のパスが存在しません`,
    fetchTemplateFailed: (label, type, error) =>
      `カスタムテンプレート "${label}"（${type}）の取得に失敗しました: ${error}`,
    parseError: (configPath) =>
      `設定ファイルの解析に失敗しました（JSON形式エラー）：\n  ${configPath}\n  組み込みのデフォルト設定を使用します。`,
    invalidFormat: (configPath, issues) =>
      `設定ファイルの形式が正しくありません：\n  ${configPath}\n${issues}\n  組み込みのデフォルト設定を使用します。`,
  },
  tempTemplate: {
    selectSource: (context) =>
      `${context} テンプレートのソースタイプを選択してください：`,
    remote: "リモート Git リポジトリ",
    local: "ローカルパス",
    localPath: {
      message: "ローカルtemplateのパスを入力してください：",
      placeholder: "例：./my-template または ~/templates/my-template",
      emptyError: "パスは空にできません",
    },
    remoteUrl: {
      message: "リモート Git リポジトリの URL を入力してください：",
      placeholder: "https://github.com/my-org/my-template.git",
      emptyError: "URL は空にできません",
      invalidError: "有効な URL を入力してください",
    },
    remoteRef: {
      message:
        "Git リポジトリのブランチまたはタグを入力してください（空欄の場合は main）：",
      placeholder: "例：main または v1.0.0",
    },
    cloning: (url) => `リモートtemplateをクローンしています... ${url}`,
    cloneSuccess:
      "リモートtemplateのクローンが成功しました，本次の実行後に自動的にクリーンアップされます",
    cloneFailed: (url) =>
      `リモートtemplateのクローンに失敗しました ${url}，URLとネットワーク接続を確認してください`,
    nextAction: {
      message: "次のアクションを選択してください：",
      skip: "このtemplateをスキップして、プロジェクトの创建を続行",
      cancel: "プロジェクト作成をキャンセル",
    },
    pathNotExist: (path) => `パスが存在しません：${path}`,
    cancelled: "プロジェクト作成がキャンセルされました",
  },
  cli: {
    template: {
      removeNameRequired:
        "削除するテンプレート名を指定してください：seele-starter template remove <name>",
      unknownSubcommand: (subcommand) =>
        `未知のサブコマンドです: template ${subcommand}`,
      availableCommands:
        "利用可能なコマンド：seele-starter template list / add / update [name] / remove <name>",
      list: {
        noCachedTemplates: "キャッシュされたテンプレートはありません。",
        cachedTemplatesTitle: "キャッシュされたテンプレート",
        source: "ソース",
        cachedAt: "キャッシュ日時",
        localPath: "ローカルパス",
        unknownTemplate: "不明なテンプレート",
        path: "パス",
      },
      update: {
        noCachedTemplates: "キャッシュされたリモートテンプレートはありません。",
        updated: "更新完了：",
        updateFailed: (label, error) => `更新失敗：${label}\n  ${error}`,
      },
      remove: {
        deleted: "テンプレートキャッシュを削除しました：",
        notFound: (targetLabel) =>
          `"${targetLabel}" という名前のテンプレートキャッシュが見つかりません。`,
      },
      add: {
        selectCategory: "追加するテンプレートのカテゴリを選択してください：",
        ui: "UIライブラリ",
        httpClient: "HTTPクライアント",
        addons: "アドオン",
        success: "テンプレートを追加しました！",
        cancelled: "操作がキャンセルされました",
      },
    },
    cache: {
      unknownSubcommand: (subcommand) =>
        `未知のサブコマンドです: cache ${subcommand}`,
      availableCommands: "利用可能なコマンド：seele-starter cache clean",
      clean: {
        confirmMessage:
          "すべてのリモートテンプレートキャッシュを削除してもよろしいですか？この操作は元に戻せません。",
        cancelled: "キャンセルしました",
        cleaned: "すべてのリモートテンプレートキャッシュを削除しました。",
      },
    },
  },
  generator: {
    inspectorNotSupported:
      "InspectorはNext.jsをサポートしていません。セットアップをスキップします。",
    templateNotFound: (type, value) =>
      `テンプレートが見つかりません：${type} "${value}"（組み込みテンプレートもカスタムテンプレートにも存在しません）。`,
    depConflict: (pkg, from, to) =>
      `依存関係のバージョン競合 "${pkg}"：現在 "${from}"、partial "${to}"、partialのバージョンを使用します。`,
    devDepConflict: (pkg, from, to) =>
      `devDependencyのバージョン競合 "${pkg}"：現在 "${from}"、partial "${to}"、partialのバージョンを使用します。`,
    scriptConflict: (script, existing) =>
      `スクリプト "${script}" は既に存在します。既存の値 "${existing}" を保持します。`,
  },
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
    custom: {
      label: "カスタムHTTPクライアント",
      hint: "選択後、他のHTTPクライアント（カスタムフックライブラリなど）を設定できます。設定が完了すると、config.jsonに保存され、将来の使用に利用されます。",
    },
    none: {
      label: "（手動設定）を使用しない",
    },
  },
  css: {
    message: "CSSスキームを選択",
    tailwindcss: {
      label: "Tailwind CSS",
      hint: "Atomic CSS、v4 ゼロ設定",
    },
    sass: {
      label: "Sass",
      hint: "変数とネストをサポートするCSSプリプロセッサ",
    },
    less: { label: "Less", hint: "CSSプリプロセッサ、Ant Designテーマに推奨" },
    none: {
      label: "ネイティブCSS",
      hint: "追加依存なし、CSS Custom Properties",
    },
    shadcnRequiresTailwind: "shadcn/ui は Tailwind CSS が必要です",
    tailwindEmotionConflict: (uiLib) =>
      `${uiLib} は CSS-in-JS（Emotion）を使用しており、Tailwind の preflight スタイルと競合する可能性があります。${uiLib} のドキュメントで共存設定を確認してください。`,
  },
  uiLibrary: {
    message: "UIライブラリの選択",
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
    custom: {
      label: "カスタムUIライブラリ",
      hint: "選択後、他のUIライブラリ（二次封装されたUIライブラリなど）を設定できます。設定が完了すると、config.jsonに保存され、将来の使用に利用されます。",
    },
    none: {
      label: "（手動設定）を使用しない",
    },
  },
  addons: {
    message: "追加する機能を選択",
    custom: {
      label: "カスタム機能",
      hint: "選択後、他の機能（状態管理ライブラリ、国際化ライブラリなど）を設定できます。設定が完了すると、config.jsonに保存され、将来の使用に利用されます。",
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
    summary: "📦 設定内容",
    appliedTemplates: "適用されたテンプレート：",
    noTemplatesApplied: "適用されたテンプレートはありません。",
    gitInitialized: "Gitリポジトリを初期化しました。",
    gitInitFailed:
      "Gitリポジトリの初期化に失敗しました。手動で 'git init' を実行してください。",
  },
  error: {
    noName: "プロジェクト名を入力してください",
    projectNameSpaces: "プロジェクト名にスペースを含めることはできません",
  },
  addCustomTemplate: {
    name: {
      message: "ライブラリ識別子 (value) を入力してください：",
      placeholder: "例：my-ui-lib",
      emptyError: "識別子は空にできません",
    },
    label: {
      message: "ライブラリの表示名を入力してください：",
      placeholder: "例：私のUIライブラリ",
      emptyError: "表示名は空にできません",
    },
    sourceType: {
      message: "ソースタイプを選択してください：",
      local: "ローカルパス",
      remote: "リモート Git リポジトリ",
    },
    localPath: {
      message: "ローカルtemplateのパスを入力してください：",
      placeholder: "例：./my-template または ~/templates/my-template",
      emptyError: "パスは空にできません",
      notExistError: (path) => `パスが存在しません：${path}`,
    },
    remoteUrl: {
      message: "リモート Git リポジトリの URL を入力してください：",
      placeholder: "例：https://github.com/my-org/my-template.git",
      emptyError: "URL は空にできません",
      invalidError: "有効な URL を入力してください",
    },
    remoteRef: {
      message:
        "Git ブランチまたはタグを入力してください（空欄の場合は main）：",
      placeholder: "例：main または v1.0.0",
    },
    remote: {
      cloning: (url) => `リモートtemplateをクローンしています... ${url}`,
      cloneSuccess:
        "リモートtemplateのクローンが成功しました，本次の実行後に自動的にクリーンアップされます",
      cloneFailed: (url) =>
        `リモートtemplateのクローンに失敗しました ${url}，URLとネットワーク接続を確認してください`,
    },
    saving: "カスタムテンプレートの設定を保存しています...",
    saveSuccess: "カスタムテンプレートの設定が保存されました！",
    saveFailed: (error) =>
      `カスタムテンプレートの設定の保存に失敗しました: ${error}`,
  },
};
