#!/usr/bin/env node

// src/index.ts
import * as p from "@clack/prompts";
import color from "picocolors";

// src/locales.ts
var locales = {
  en: {
    projectName: { message: "Project Name:" },
    framework: {
      message: "Select Framework:",
      choices: {
        react: "Most popular frontend library",
        vue: "The progressive JavaScript framework"
      }
    },
    useTS: { message: "Use TypeScript?" },
    withInspector: {
      message: "Add Click-to-Component Inspector?",
      active: "Yes (Recommended)",
      inactive: "No"
    },
    messages: {
      welcome: "\u{1F680} Welcome to Seele CLI!",
      cancel: "Operation cancelled",
      success: "\u2714 Configuration collected! Preparing to generate:"
    }
  },
  zh: {
    projectName: { message: "\u9879\u76EE\u540D\u79F0:" },
    framework: {
      message: "\u9009\u62E9\u6846\u67B6:",
      choices: {
        react: "\u6700\u6D41\u884C\u7684\u524D\u7AEF\u5E93",
        vue: "\u6613\u5B66\u6613\u7528\u7684\u6E10\u8FDB\u5F0F\u6846\u67B6"
      }
    },
    useTS: { message: "\u4F7F\u7528 TypeScript?" },
    withInspector: {
      message: "\u662F\u5426\u9884\u88C5\u70B9\u51FB\u8DF3\u8F6C\u4EE3\u7801\u5DE5\u5177?",
      active: "\u662F (\u63A8\u8350)",
      inactive: "\u5426"
    },
    messages: {
      welcome: "\u{1F680} \u6B22\u8FCE\u4F7F\u7528 Seele CLI\uFF01",
      cancel: "\u64CD\u4F5C\u5DF2\u53D6\u6D88",
      success: "\u2714 \u914D\u7F6E\u6536\u96C6\u5B8C\u6210\uFF01\u51C6\u5907\u751F\u6210\u7684\u914D\u7F6E\u5982\u4E0B\uFF1A"
    }
  },
  ja: {
    projectName: { message: "\u30D7\u30ED\u30B8\u30A7\u30AF\u30C8\u540D:" },
    framework: {
      message: "\u30D5\u30EC\u30FC\u30E0\u30EF\u30FC\u30AF\u3092\u9078\u629E:",
      choices: {
        react: "\u6700\u3082\u4EBA\u6C17\u306E\u3042\u308B\u30D5\u30ED\u30F3\u30C8\u30A8\u30F3\u30C9\u30E9\u30A4\u30D6\u30E9\u30EA",
        vue: "\u89AA\u3057\u307F\u3084\u3059\u3044Progressive\u30D5\u30EC\u30FC\u30E0\u30EF\u30FC\u30AF"
      }
    },
    useTS: { message: "TypeScript\u3092\u4F7F\u7528\u3057\u307E\u3059\u304B?" },
    withInspector: {
      message: "\u30AF\u30EA\u30C3\u30AF\u3067\u30B3\u30FC\u30C9\u306B\u30B8\u30E3\u30F3\u30D7\u3059\u308B\u6A5F\u80FD\u3092\u8FFD\u52A0\u3057\u307E\u3059\u304B?",
      active: "\u306F\u3044 (\u63A8\u5968)",
      inactive: "\u3044\u3044\u3048"
    },
    messages: {
      welcome: "\u{1F680} Seele CLI\u3078\u3088\u3046\u3053\u305D\uFF01",
      cancel: "\u64CD\u4F5C\u304C\u30AD\u30E3\u30F3\u30BB\u30EB\u3055\u308C\u307E\u3057\u305F",
      success: "\u2714 \u8A2D\u5B9A\u304C\u5B8C\u4E86\u3057\u307E\u3057\u305F\uFF01\u751F\u6210\u5185\u5BB9\u306F\u4EE5\u4E0B\u306E\u901A\u308A\u3067\u3059\uFF1A"
    }
  }
};

// src/index.ts
async function init() {
  console.clear();
  p.intro(color.bgCyan(color.black(" Seele CLI ")));
  const lang = await p.select({
    message: "Select your language / \u9009\u62E9\u4F60\u7684\u8BED\u8A00",
    options: [
      { value: "en", label: "English" },
      { value: "zh", label: "\u4E2D\u6587" },
      { value: "ja", label: "\u65E5\u672C\u8A9E" }
    ]
  });
  if (p.isCancel(lang)) {
    p.cancel("Operation cancelled");
    process.exit(0);
  }
  const t = locales[lang];
  const project = await p.group({
    name: () => p.text({ message: t.projectName.message })
  });
}
init().catch(console.error);
