# カスタムテンプレート設定ガイド

このドキュメントは、**チーム内部またはサードパーティの UI/HTTP ライブラリ**を `seele-starter` CLI フローに統合したいユーザーを対象としています。ローカルに設定ファイルを作成することで、CLI のインタラクティブオプションに独自のテンプレートを表示させることができます。

---

## 設定ファイルの位置

```
~/.Seele-starter/config.json
```

- このファイルは**現在のシステムユーザーにグローバルに適用**され、`seele-starter` で作成されたすべてのプロジェクトに適用されます。
- ファイルが存在しない場合、CLI はビルトインのデフォルト設定をエラーなしで静かに使用します。

---

## クイックスタート

最小設定の例——UI ライブラリオプションにカスタムオプションを追加：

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

このファイルを作成した後、`npx seele-starter` を実行すると、UI ライブラリ選択ステップに "My UI Library" が表示されます。

---

## 完全な設定フォーマット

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

### トップレベルフィールド

| フィールド | 型 | 必須 | 説明 |
|----------|------|------|------|
| `version` | `string` | **はい** | 設定バージョン番号、今は `"1.0.0"` を記入 |
| `customTemplates` | `object` | **はい** | カスタムテンプレート設定、少なくともこのオブジェクトを宣言する必要があります（空でも可） |
| `settings` | `object` | いいえ | 動作設定、下の説明を参照 |

---

## customTemplates フィールド

### TemplateItem フォーマット

`ui`、`httpClient`、`addons` の3つの配列の各項目は次の形式に従います：

| フィールド | 型 | 必須 | 説明 |
|----------|------|------|------|
| `value` | `string` | **はい** | オプションの一意の識別子（プログラム内部使用） |
| `label` | `string` | **はい** | CLI メニューに表示される名前 |
| `hint` | `string` | いいえ | オプションの右側に表示される灰色のヒントテキスト |
| `path` | `string` | **はい**（`source`と二択） | テンプレートディレクトリへのパス、`~` と絶対パスをサポート |
| `source` | `object` | いいえ（`path`と二択） | リモートテンプレートソース（リモートテンプレートセクションを参照） |
| `icon` | `string` | いいえ | label の前に表示されるアイコン（絵文字または unicode シンボル） |
| `docs` | `string` | いいえ | テンプレートドキュメントリンク、生成完了後にユーザーに表示 |
| `priority` | `number` | いいえ | ソート優先度、値が大きいほど前に表示される、デフォルトは `0` |

**例：**

```json
{
  "value": "my-ui",
  "label": "My UI Library",
  "hint": "社内コンポーネントライブラリ",
  "path": "~/templates/my-ui",
  "icon": "🎨",
  "docs": "https://my-ui.example.com/docs",
  "priority": 10
}
```

---

### リモートテンプレート

ローカルの `path` の代わりに、`source` を使用して git リポジトリからテンプレートを取得できます：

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

| Source フィールド | 型 | 必須 | 説明 |
|-----------------|------|------|------|
| `type` | `"git"` | **はい** | ソースタイプ、現在サポートされているのは `"git"` のみ |
| `url` | `string` | **はい** | Git リポジトリ URL |
| `branch` | `string` | いいえ | 使用するブランチ、デフォルトは `main` |
| `tag` | `string` | いいえ | 使用する特定のタグ（`branch` と相互排他的） |
| `subdirectory` | `string` | いいえ | テンプレートとして使用されるリポジトリ内のサブディレクトリ |

リモートテンプレートは初回取得後にローカルにキャッシュされます。キャッシュされたテンプレートを管理するには CLI コマンドを使用します：
- `seele-starter template list` — キャッシュされたテンプレートを一覧表示
- `seele-starter template update [name]` — キャッシュされたテンプレートを更新
- `seele-starter template remove <name>` — キャッシュされたテンプレートを削除
- `seele-starter cache clean` — すべてのキャッシュされたテンプレートをクリーン

---

### customTemplates.ui — カスタム UI ライブラリ

カスタム UI オプションは**組み込み UI オプションの後、None の前**に挿入され、`priority` の降順でソートされます。

**CLI メニュー例：**

```
◆ Select UI Library
│  ● Tailwind CSS
│  ○ Ant Design
│  ○ Material-UI
│  ○ shadcn/ui
│  ○ My UI Library   ← カスタム、組み込みオプションの後に表示
│  ○ None           ← 常に最後
```

---

### customTemplates.httpClient — カスタム HTTP クライアント

カスタム HTTP クライアントオプションは**組み込みオプション（Fetch / Axios）の後に追加**され、`priority` の降順でソートされます。

> HTTP クライアントステップは、データリクエスト方式（TanStack Query / SWR）を選択した場合にのみ表示されます。

---

### customTemplates.addons — カスタムアドオン

アドオンはマルチ選択メニューです。カスタムアドオンはアドオン選択ステップに**全量表示**され、`priority` の降順でソートされます（ソートなしの場合は設定ファイル内の順序で表示されます）。

---

## settings フィールド

| フィールド | 型 | デフォルト | 説明 |
|----------|------|-----------|------|
| `checkUpdates` | `boolean` | — | 起動時に CLI 更新を確認するかどうか |
| `autoMerge.dependencies` | `boolean` | — | テンプレートの `dependencies` / `devDependencies` を自動マージするかどうか |
| `autoMerge.scripts` | `boolean` | — | テンプレートの `scripts` フィールドを自動マージするかどうか |
| `autoMerge.configs` | `boolean` | — | テンプレートの他の設定ファイルを自動マージするかどうか |
| `conflictStrategy` | `"prompt" \| "overwrite" \| "cancel"` | — | ファイル競合発生時の処理戦略 |

### conflictStrategy の説明

| 値 | 動作 |
|----|------|
| `"prompt"` | 競合发生时逐一询问用户如何处理 |
| `"overwrite"` | 警告なしで既存のファイルを自動的に上書き |
| `"cancel"` | 競合发生时立即终止生成流程 |

---

## テンプレートディレクトリ構造

各カスタムテンプレートはローカルディレクトリに対応し、`path` フィールドがそのディレクトリを指します。ディレクトリ構造：

```
~/templates/my-ui/
├── template.json          # オプション、テンプレートメタ情報
├── package.json.partial   # 推奨、マージする依存関係とスクリプトを宣言
├── src/
│   └── ...               # コピーするソースファイル
└── public/
    └── ...
```

---

### template.json（オプション）

`template.json` はテンプレートメタ情報ファイルで、すべてのフィールドはオプションです。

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

| フィールド | 型 | 説明 |
|----------|------|------|
| `name` | `string` | テンプレート名 |
| `version` | `string` | テンプレートバージョン |
| `type` | `string` | テンプレートタイプ（例：`"ui"`、`"httpClient"`、`"addon"`） |
| `requiresTypeScript` | `boolean` | TypeScript が必要かどうか。ユーザーが JS プロジェクトを選択した場合、CLI は `▲ warn` を出力しますが生成をブロックしません |
| `files.copy` | `string[]` | ターゲットプロジェクトにコピーするファイル/ディレクトリリスト |
| `files.ignore` | `string[]` | コピーから除外するファイル/ディレクトリ |
| `hooks.postGenerate` | `string` | テンプレートの適用後に実行されるシェルコマンド |

> **TypeScript 互換性の注意**：テンプレートが `"requiresTypeScript": true` を宣言しているが、ユーザーが JavaScript プロジェクトを選択した場合、CLI は警告を出力しますが生成を続行します：
>
> ```
> ▲  warn  Custom template "my-ui" requires TypeScript, but the project is configured for JavaScript.
> ```

---

### package.json.partial（推奨）

`package.json.partial` には、ターゲットプロジェクトの `package.json` に**マージする**必要があるフィールドのみが含まれます。完全な `package.json` である必要はありません。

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

**マージルール：**

- `dependencies` / `devDependencies`：直接マージ、バージョン競合がある場合、**テンプレートのバージョンが既存のバージョンを上書き**します。
- `scripts`：マージ時、キーがターゲットの `package.json` に既に存在する場合、**元の値が保持され、上書きされません**。

---

## ファイルマージ優先度

複数のテンプレート（組み込み + カスタム）が同時に適用される場合、ファイルの内容は次の優先度でマージされます（数字が大きいほど優先度が高い）：

```
1. base（ベーステンプレート）
2. 組み込み UI テンプレート
3. 組み込み data-fetching テンプレート
4. ユーザー定義テンプレート（最高優先度）
```

ユーザー定義テンプレートのコンテンツは、同じパスの組み込みテンプレートファイルを上書きします。

---

## エラー処理

| 情形 | 動作 |
|------|------|
| 設定ファイルが存在しない | 警告なしで組み込みデフォルト設定を使用、CLI は正常に実行 |
| JSON フォーマットエラー（構文問題） | `▲ warn` を出力 + 組み込みデフォルト設定を使用 |
| Zod バリデーション失敗（フィールドタイプ/必須項目エラー） | `▲ warn` を具体的な問題フィールドと共に列出 + 組み込みデフォルト設定を使用 |
| 単一テンプレートの `path` が存在しない | `▲ warn` を出力してそのテンプレートをスキップ、他のテンプレートは正常にロード |
| リモートテンプレートの取得失敗 | `▲ warn` を 출력してそのテンプレートをスキップ、キャッシュが存在すればキャッシュを使用 |

**警告出力の例：**

```
▲  warn  設定ファイルの解析に失敗しました（JSON形式エラー）：
         ~/.Seele-starter/config.json
         組み込みのデフォルト設定を使用します。
```

```
▲  warn  Custom Template "my-ui" (ui) path does not exist
```

```
▲  warn  Failed to fetch remote template "my-remote-ui" (ui): connection timeout
```

---

## パスサポート

`path` フィールドは次の形式をサポートしています：

| 形式 | 例 |
|------|-----|
| `~` で始まる（ホームディレクトリ） | `~/templates/my-ui` |
| 絶対パス | `/opt/company/templates/my-ui` |

相対パス（例：`./templates/my-ui`）はサポートされていません。

---

## 完全な例

以下は、企業内部使用シナリオの完全な設定例です：

```json
{
  "version": "1.0.0",
  "customTemplates": {
    "ui": [
      {
        "value": "acme-design",
        "label": "Acme Design System",
        "hint": "社内コンポーネントライブラリ v3",
        "path": "~/company/templates/acme-design",
        "icon": "🏢",
        "priority": 10
      },
      {
        "value": "acme-mobile",
        "label": "Acme Mobile UI",
        "hint": "モバイル対応のコンポーネントライブラリ",
        "path": "/opt/company/templates/acme-mobile",
        "icon": "📱",
        "priority": 5
      }
    ],
    "httpClient": [
      {
        "value": "acme-request",
        "label": "Acme Request",
        "hint": "認証とエラー処理を封入した内部リクエストライブラリ",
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
        "hint": "社内トラッキング SDK",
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
