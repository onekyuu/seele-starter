import path from "node:path";
import { existsSync } from "node:fs";
import * as p from "@clack/prompts";
import color from "picocolors";

import { generate } from "../generator";
import { locales } from "../locales";
import { setLocale } from "../locale";
import type { LocaleConfig } from "../locales/types";
import { loadConfig } from "../config/loader";
import { buildAppliedSummary } from "../config/display";
import { logo } from "../assets";
import {
  promptBasic,
  promptData,
  promptUI,
  promptAddons,
  promptFinal,
} from "./prompts";
import { runInstall, runUpdateLatest } from "./install";
import {
  setupSignalHandlers,
  removeSignalHandlers,
  type CleanupState,
} from "./signals";
import { HttpClientOption } from "../types";
import { runGit } from "../lib/git";

export async function init(): Promise<void> {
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

  const basic = await promptBasic(t);
  const data = await promptData(t, userConfig);
  const ui = await promptUI(t, userConfig, basic.buildTool);
  const addons = await promptAddons(t, userConfig);
  const final = await promptFinal(t, basic.name);

  const cleanupState: CleanupState = {
    tempDir: null,
    targetDir: final.isNewTargetDir ? final.targetDir : null,
  };

  const s = p.spinner();
  s.start(t.messages.generating || "Generating project...");

  const signalHandler = setupSignalHandlers(s, cleanupState);

  try {
    await generate({
      projectName: basic.name,
      buildTool: basic.buildTool,
      packageManager: basic.packageManager,
      useTS: basic.useTS,
      ...data,
      httpClient: data.httpClient as HttpClientOption | string,
      ...ui,
      addons: addons.selectedAddons,
      userConfig,
      onTempDirCreated: (dir) => {
        cleanupState.tempDir = dir;
      },
    });
    cleanupState.targetDir = null;
  } finally {
    removeSignalHandlers(signalHandler);
  }

  s.stop(t.messages.finished || "Project generated!");

  const projectDir = final.targetDir;

  // Initialize git repository if one does not already exist
  if (!existsSync(path.join(projectDir, ".git"))) {
    try {
      await runGit(["init"], projectDir);
      p.log.success(t.messages.gitInitialized ?? "Git repository initialized.");
    } catch {
      p.log.warn(
        t.messages.gitInitFailed ??
          "Failed to initialize git repository. Run 'git init' manually.",
      );
    }
  }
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
    addons: addons.selectedAddons,
    userConfig,
    messages: {
      appliedTemplates: t.messages.appliedTemplates ?? "Applied templates:",
      noTemplatesApplied:
        t.messages.noTemplatesApplied ?? "No templates applied.",
    },
  });

  if (summary) {
    p.note(summary, t.messages.summary || "Summary");
  }

  if (final.shouldInstallDeps) {
    const installSpinner = p.spinner();
    installSpinner.start(t.installDeps.installing);
    try {
      await runInstall(basic.packageManager, projectDir);
      installSpinner.stop(t.installDeps.installed);
      const nextSteps = `cd ${basic.name}\n${basic.packageManager} run dev`;
      p.note(nextSteps, t.messages.nextSteps || "Next steps");
    } catch {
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
