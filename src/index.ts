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

  const project = await p.group(
    {
      name: () =>
        p.text({
          message: t.projectName.message,
          placeholder: "my-seele-app",
          defaultValue: "my-seele-app",
          validate: (value) => {
            if (!value) return t.error.noName;
            if (value.includes(" ")) return t.error.projectNameSpaces;
          },
        }),
      framework: () =>
        p.select({
          message: t.framework.message,
          options: [
            { value: "react", label: `React - ${t.framework.choices.react}` },
            { value: "vue", label: `Vue - ${t.framework.choices.vue}` },
          ],
        }),
      useTS: () =>
        p.confirm({
          message: t.useTS.message,
          initialValue: true,
        }),
      withInspector: () =>
        p.confirm({
          message: t.withInspector.message,
          initialValue: true,
          active: t.withInspector.active,
          inactive: t.withInspector.inactive,
        }),
    },
    {
      onCancel: () => {
        p.cancel(t.messages.cancel);
        process.exit(0);
      },
    },
  );
  const nextSteps = `cd ${project.name}\nnpm install\nnpm run dev`;
  p.note(nextSteps, t.messages.nextSteps);
  p.outro(color.green(t.messages.success));

  console.log(project);
}

init().catch(console.error);
