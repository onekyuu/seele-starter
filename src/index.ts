#!/usr/bin/env node
import * as p from "@clack/prompts";
import color from "picocolors";
import { generate } from "./generator";
import { locales } from "./locales";
import {
  BuildToolOption,
  DataFetchingOption,
  HttpClientOption,
  OverwriteOption,
  PackageManagerOption,
  UILibraryOption,
} from "./types";
import { LocaleConfig } from "./locales/types";
import { spawn } from "node:child_process";
import path from "node:path";
import fs from "fs-extra";

function runInstall(packageManager: string, cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(packageManager, ["install"], {
      cwd,
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else
        reject(new Error(`${packageManager} install exited with code ${code}`));
    });
    proc.on("error", reject);
  });
}

async function init() {
  console.clear();
  p.intro(color.bgCyan(color.black(" Seele Starter")));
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

  const basic = await p.group(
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
      buildTool: () =>
        p.select({
          message: t.buildTool.message,
          options: [
            {
              value: BuildToolOption.Vite,
              label: "Vite",
              hint: t.buildTool.vite.hint,
            },
            {
              value: BuildToolOption.NextJS,
              label: "Next.js",
              hint: t.buildTool.nextjs.hint,
            },
          ],
          initialValue: BuildToolOption.Vite,
        }),
      packageManager: () =>
        p.select({
          message: t.packageManager.message,
          options: [
            {
              value: PackageManagerOption.NPM,
              label: PackageManagerOption.NPM,
            },
            {
              value: PackageManagerOption.Yarn,
              label: PackageManagerOption.Yarn,
            },
            {
              value: PackageManagerOption.PNPM,
              label: PackageManagerOption.PNPM,
            },
          ],
        }),
      useTS: () =>
        p.confirm({
          message: t.useTS.message,
          initialValue: true,
        }),
    },
    {
      onCancel: () => {
        p.cancel(t.messages.cancel);
        process.exit(0);
      },
    },
  );

  const data = (await p.group({
    dataFetching: () =>
      p.select({
        message: t.dataFetching.message,
        options: [
          {
            value: DataFetchingOption.TanstackQuery,
            label: t.dataFetching.tanstackQuery.label,
            hint: t.dataFetching.tanstackQuery.hint,
          },
          {
            value: DataFetchingOption.SWR,
            label: t.dataFetching.swr.label,
            hint: t.dataFetching.swr.hint,
          },
          {
            value: DataFetchingOption.None,
            label: t.dataFetching.none.label,
            hint: t.dataFetching.none.hint,
          },
        ],
        initialValue: DataFetchingOption.TanstackQuery,
      }),
    httpClient: ({ results }) =>
      results.dataFetching !== DataFetchingOption.None
        ? p.select({
            message: t.httpClient.message,
            options: [
              {
                value: HttpClientOption.Fetch,
                label: t.httpClient.fetch.label,
                hint: t.httpClient.fetch.hint,
              },
              {
                value: HttpClientOption.Axios,
                label: t.httpClient.axios.label,
                hint: t.httpClient.axios.hint,
              },
            ],
            initialValue: HttpClientOption.Fetch,
          })
        : Promise.resolve(HttpClientOption.Fetch),
  })) as { dataFetching: DataFetchingOption; httpClient: HttpClientOption };

  const ui = await p.group({
    uiLibrary: () =>
      p.select({
        message: t.uiLibrary.message,
        options: [
          {
            value: UILibraryOption.TailwindCSS,
            label: t.uiLibrary.tailwindcss.label,
            hint: t.uiLibrary.tailwindcss.hint,
          },
          {
            value: UILibraryOption.AntD,
            label: t.uiLibrary.antd.label,
            hint: t.uiLibrary.antd.hint,
          },
          {
            value: UILibraryOption.MaterialUI,
            label: t.uiLibrary.materialUI.label,
            hint: t.uiLibrary.materialUI.hint,
          },
          {
            value: UILibraryOption.Shadcn,
            label: t.uiLibrary.shadcn.label,
            hint: t.uiLibrary.shadcn.hint,
          },
          {
            value: UILibraryOption.None,
            label: t.uiLibrary.none.label,
            hint: t.uiLibrary.none.hint,
          },
        ],
        initialValue: UILibraryOption.TailwindCSS,
      }),
  });
  let withInspector = false;
  if (basic.buildTool === "vite") {
    const result = await p.confirm({
      message: t.withInspector.message,
      initialValue: true,
      active: t.withInspector.active,
      inactive: t.withInspector.inactive,
    });
    if (p.isCancel(result)) {
      p.cancel(t.messages.cancel);
      process.exit(0);
    }
    withInspector = result;
  }

  const installDepsResult = await p.confirm({
    message: t.installDeps.message,
    initialValue: true,
  });
  if (p.isCancel(installDepsResult)) {
    p.cancel(t.messages.cancel);
    process.exit(0);
  }
  const shouldInstallDeps = installDepsResult;

  const targetDir = path.resolve(process.cwd(), basic.name);
  if (await fs.pathExists(targetDir)) {
    const overwriteResult = await p.select({
      message: t.overwrite.message,
      options: [
        { value: OverwriteOption.Overwrite, label: t.overwrite.overwrite },
        { value: OverwriteOption.Merge, label: t.overwrite.merge },
        { value: OverwriteOption.Cancel, label: t.overwrite.cancel },
      ],
    });
    if (p.isCancel(overwriteResult) || overwriteResult === OverwriteOption.Cancel) {
      p.cancel(t.messages.cancel);
      process.exit(0);
    }
    if (overwriteResult === OverwriteOption.Overwrite) {
      await fs.remove(targetDir);
    }
  }

  const s = p.spinner();
  s.start(t.messages.generating || "Generating project...");

  await generate({
    projectName: basic.name,
    buildTool: basic.buildTool,
    packageManager: basic.packageManager,
    useTS: basic.useTS,
    withInspector: withInspector,
    ...data,
    ...ui,
  });
  s.stop(t.messages.finished || "Project generated!");

  const projectDir = path.resolve(process.cwd(), basic.name);
  if (shouldInstallDeps) {
    const installSpinner = p.spinner();
    installSpinner.start(t.installDeps.installing);
    try {
      await runInstall(basic.packageManager, projectDir);
      installSpinner.stop(t.installDeps.installed);
      const nextSteps = `cd ${basic.name}\n${basic.packageManager} run dev`;
      p.note(nextSteps, t.messages.nextSteps || "Next steps");
    } catch (error) {
      installSpinner.stop(t.installDeps.failed);
      p.log.warn(`${basic.packageManager} install`);
      const nextSteps = `cd ${basic.name}\n${basic.packageManager} install\n${basic.packageManager} run dev`;
      p.note(nextSteps, t.messages.nextSteps || "Next steps");
    }
  } else {
    const nextSteps = `cd ${basic.name}\n${basic.packageManager} install\n${basic.packageManager} run dev`;
    p.note(nextSteps, t.messages.nextSteps || "Next steps");
  }
}

init().catch(console.error);
