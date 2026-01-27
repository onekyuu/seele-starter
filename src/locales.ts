export interface LocaleConfig {
  projectName: {
    message: string;
  };
  framework: {
    message: string;
    choices: {
      react: string;
      vue: string;
    };
  };
  useTS: {
    message: string;
  };
  withInspector: {
    message: string;
    active: string;
    inactive: string;
  };
  messages: {
    welcome: string;
    cancel: string;
    success: string;
  };
}

export const locales: Record<string, LocaleConfig> = {
  en: {
    projectName: { message: "Project Name:" },
    framework: {
      message: "Select Framework:",
      choices: {
        react: "Most popular frontend library",
        vue: "The progressive JavaScript framework",
      },
    },
    useTS: { message: "Use TypeScript?" },
    withInspector: {
      message: "Add Click-to-Component Inspector?",
      active: "Yes (Recommended)",
      inactive: "No",
    },
    messages: {
      welcome: "🚀 Welcome to Seele CLI!",
      cancel: "Operation cancelled",
      success: "✔ Configuration collected! Preparing to generate:",
    },
  },
  zh: {
    projectName: { message: "项目名称:" },
    framework: {
      message: "选择框架:",
      choices: {
        react: "最流行的前端库",
        vue: "易学易用的渐进式框架",
      },
    },
    useTS: { message: "使用 TypeScript?" },
    withInspector: {
      message: "是否预装点击跳转代码工具?",
      active: "是 (推荐)",
      inactive: "否",
    },
    messages: {
      welcome: "🚀 欢迎使用 Seele CLI！",
      cancel: "操作已取消",
      success: "✔ 配置收集完成！准备生成的配置如下：",
    },
  },
  ja: {
    projectName: { message: "プロジェクト名:" },
    framework: {
      message: "フレームワークを選択:",
      choices: {
        react: "最も人気のあるフロントエンドライブラリ",
        vue: "親しみやすいProgressiveフレームワーク",
      },
    },
    useTS: { message: "TypeScriptを使用しますか?" },
    withInspector: {
      message: "クリックでコードにジャンプする機能を追加しますか?",
      active: "はい (推奨)",
      inactive: "いいえ",
    },
    messages: {
      welcome: "🚀 Seele CLIへようこそ！",
      cancel: "操作がキャンセルされました",
      success: "✔ 設定が完了しました！生成内容は以下の通りです：",
    },
  },
};
