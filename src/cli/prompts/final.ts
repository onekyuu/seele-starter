import * as p from "@clack/prompts";
import path from "node:path";
import fs from "fs-extra";
import { OverwriteOption } from "../../types";
import type { LocaleConfig } from "../../locales/types";

export interface FinalAnswers {
  shouldInstallDeps: boolean;
  targetDir: string;
  isNewTargetDir: boolean;
}

export async function promptFinal(
  t: LocaleConfig,
  projectName: string
): Promise<FinalAnswers> {
  const installDepsResult = await p.confirm({
    message: t.installDeps.message,
    initialValue: true,
  });

  if (p.isCancel(installDepsResult)) {
    p.cancel(t.messages.cancel);
    process.exit(0);
  }

  const targetDir = path.resolve(process.cwd(), projectName);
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

    if (p.isCancel(overwriteResult) || overwriteResult === OverwriteOption.Cancel) {
      p.cancel(t.messages.cancel);
      process.exit(0);
    }

    if (overwriteResult === OverwriteOption.Overwrite) {
      await fs.remove(targetDir);
    } else {
      isNewTargetDir = false;
    }
  }

  return {
    shouldInstallDeps: installDepsResult,
    targetDir,
    isNewTargetDir,
  };
}
