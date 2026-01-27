#!/usr/bin/env node
import * as p from "@clack/prompts";
import color from "picocolors";
import { locales, type LocaleConfig } from "./locales";

async function init() {
  console.clear();
  p.intro(color.bgCyan(color.black(" Seele CLI ")));
  const lang = await p.select({
    message: "Select your language / 选择你的语言 / 言語を選択してください",
    options: [
      { value: "en", label: "English" },
      { value: "zh", label: "中文" },
      { value: "ja", label: "日本語" },
    ],
  });
  if (p.isCancel(lang)) {
    p.cancel("Operation cancelled");
    process.exit(0);
  }
  const t: LocaleConfig = locales[lang as keyof typeof locales];

  const project = await p.group({
    name: () => p.text({ message: t.projectName.message }),
  });
}

init().catch(console.error);
