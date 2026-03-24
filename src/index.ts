#!/usr/bin/env node
import * as p from "@clack/prompts";
import color from "picocolors";
import { generate } from "./generator";
import { locales } from "./locales";
import { setLocale, getLocale } from "./locale";
import {
  BuildToolOption,
  CSSOption,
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
import { loadConfig } from "./config/loader";
import { getCustomAddons, mergeHttpClientOptions, mergeUIOptions } from "./config/merger";
import { buildAppliedSummary } from "./config/display";
import { logo } from "./assets";
import { cacheClean, templateList, templateRemove, templateUpdate } from "./commands/template";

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

function getUpdateLatestCommand(packageManager: string): { cmd: string; args: string[] } {
  switch (packageManager) {
    case "yarn":
      return { cmd: "yarn", args: ["up", "--latest"] };
    case "pnpm":
      return { cmd: "pnpm", args: ["update", "--latest"] };
    default:
      return { cmd: "npm", args: ["update", "--latest"] };
  }
}

function runUpdateLatest(packageManager: string, cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const { cmd, args } = getUpdateLatestCommand(packageManager);
    const proc = spawn(cmd, args, {
      cwd,
      stdio: "pipe",
      shell: process.platform === "win32",
    });
    let stderr = "";
    proc.stderr?.on("data", (data) => {
      stderr += data.toString();
    });
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else if (stderr.includes("EBADENGINE")) {
        resolve();
      } else {
        reject(new Error(`${cmd} ${args.join(" ")} exited with code ${code}`));
      }
    });
    proc.on("error", reject);
  });
}

async function init() {
  console.clear();
  p.intro(color.cyan(logo));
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
  setLocale(lang as string);
  const t: LocaleConfig = locales[lang as keyof typeof locales];
  const userConfig = await loadConfig();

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

  const builtinHttpOptions = [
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
  ];

  const data = await p.group({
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
    httpClient: ({ results }) => {
      const httpClientOptions = mergeHttpClientOptions(
        builtinHttpOptions,
        userConfig,
      );
      return results.dataFetching !== DataFetchingOption.None
        ? p.select({
            message: t.httpClient.message,
            options: httpClientOptions,
            initialValue: HttpClientOption.Fetch,
          })
        : Promise.resolve(HttpClientOption.Fetch);
    },
  });

  const cssOption = await p.select({
    message: t.css.message,
    options: [
      {
        value: CSSOption.TailwindCSS,
        label: t.css.tailwindcss.label,
        hint: t.css.tailwindcss.hint,
      },
      {
        value: CSSOption.Sass,
        label: t.css.sass.label,
        hint: t.css.sass.hint,
      },
      {
        value: CSSOption.Less,
        label: t.css.less.label,
        hint: t.css.less.hint,
      },
      {
        value: CSSOption.None,
        label: t.css.none.label,
        hint: t.css.none.hint,
      },
    ],
    initialValue: CSSOption.TailwindCSS,
  });
  if (p.isCancel(cssOption)) {
    p.cancel(t.messages.cancel);
    process.exit(0);
  }

  function getUICompatibility(
    uiValue: UILibraryOption | string,
  ): { disabled: boolean; reason?: string } {
    if (
      uiValue === UILibraryOption.Shadcn &&
      cssOption !== CSSOption.TailwindCSS
    ) {
      return { disabled: true, reason: t.css.shadcnRequiresTailwind };
    }
    return { disabled: false };
  }

  const builtinUIOptions = [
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
    },
  ].map((opt) => {
    const compat = getUICompatibility(opt.value);
    return {
      ...opt,
      hint: compat.disabled ? compat.reason : opt.hint,
      disabled: compat.disabled,
    };
  });

  const uiOptions = mergeUIOptions(builtinUIOptions, userConfig);

  const ui = await p.group({
    uiLibrary: () =>
      p.select({
        message: t.uiLibrary.message,
        options: uiOptions,
        initialValue: UILibraryOption.None,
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

  const customAddons = getCustomAddons(userConfig)
  let selectedAddons: string[] = []
  if (customAddons.length > 0) {
    const addonResult = await p.multiselect({
      message: "Select custom addons (optional)",
      options: customAddons,
      required: false,
    })

    if (p.isCancel(addonResult)) {
      p.cancel(t.messages.cancel);
      process.exit(0);
    }

    selectedAddons = addonResult as string[];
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
  let isNewTargetDir = true;
  if (await fs.pathExists(targetDir)) {
    const overwriteResult = await p.select({
      message: t.overwrite.message,
      options: [
        { value: OverwriteOption.Overwrite, label: t.overwrite.overwrite },
        { value: OverwriteOption.Merge, label: t.overwrite.merge },
        { value: OverwriteOption.Cancel, label: t.overwrite.cancel },
      ],
    });
    if (
      p.isCancel(overwriteResult) ||
      overwriteResult === OverwriteOption.Cancel
    ) {
      p.cancel(t.messages.cancel);
      process.exit(0);
    }
    if (overwriteResult === OverwriteOption.Overwrite) {
      await fs.remove(targetDir);
    } else {
      isNewTargetDir = false;
    }
  }

  const s = p.spinner();
  s.start(t.messages.generating || "Generating project...");

  const cleanupState = {
    tempDir: null as string | null,
    targetDir: isNewTargetDir ? targetDir : null,
  };
  let cleanupInProgress = false;

  const handleSignal = async () => {
    if (cleanupInProgress) return;
    cleanupInProgress = true;

    s.stop("Generation cancelled.");

    try {
      if (cleanupState.tempDir) {
        await fs.rm(cleanupState.tempDir, { recursive: true, force: true });
      }
    } catch {}
    try {
      if (cleanupState.targetDir) {
        await fs.rm(cleanupState.targetDir, { recursive: true, force: true });
      }
    } catch {}

    process.exit(1);
  };

  process.on("SIGINT", handleSignal);
  process.on("SIGTERM", handleSignal);

  try {
    await generate({
      projectName: basic.name,
      buildTool: basic.buildTool,
      packageManager: basic.packageManager,
      useTS: basic.useTS,
      withInspector: withInspector,
      ...data,
      httpClient: data.httpClient as HttpClientOption | string,
      ...ui,
      cssOption: cssOption as CSSOption,
      addons: selectedAddons,
      userConfig,
      onTempDirCreated: (dir) => { cleanupState.tempDir = dir; },
    });
    cleanupState.targetDir = null;
  } finally {
    process.off("SIGINT", handleSignal);
    process.off("SIGTERM", handleSignal);
  }

  s.stop(t.messages.finished || "Project generated!");

  const projectDir = path.resolve(process.cwd(), basic.name);
  const updateSpinner = p.spinner();
  updateSpinner.start("Updating dependencies to latest...");
  try {
    await runUpdateLatest(basic.packageManager, projectDir);
    updateSpinner.stop("Dependencies updated to latest!");
  } catch {
    updateSpinner.stop();
    p.log.warn("Failed to update dependencies, using template versions");
  }

  const summary = buildAppliedSummary({
   uiLibrary: ui.uiLibrary,
    httpClient: data.httpClient as HttpClientOption | string,
    dataFetching: data.dataFetching,
    addons: selectedAddons,
    userConfig,
  })
  if (summary) {
    p.note(summary, t.messages.summary || "Summary");
  }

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

async function main() {
  const t = getLocale();
  const [,, command, subcommand, ...rest] = process.argv;

  if (command === "template") {
    switch (subcommand) {
      case "list":
        await templateList();
        break;
      case "update":
        await templateUpdate(rest[0]);
        break;
      case "remove":
        if (!rest[0]) {
          p.log.error(t.cli.template.removeNameRequired);
          process.exit(1);
        }
        await templateRemove(rest[0]);
        break;
      default:
        p.log.error(t.cli.template.unknownSubcommand(subcommand ?? ""));
        p.log.info(t.cli.template.availableCommands);
        process.exit(1);
    }
    return;
  }

  if (command === "cache") {
    switch (subcommand) {
      case "clean":
        await cacheClean();
        break;
      default:
        p.log.error(t.cli.cache.unknownSubcommand(subcommand ?? ""));
        p.log.info(t.cli.cache.availableCommands);
        process.exit(1);
    }
    return;
  }

  await init();
}

main().catch(console.error);
