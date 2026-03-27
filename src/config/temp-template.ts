import os from "node:os";
import path from "node:path";
import * as p from "@clack/prompts";
import fs from "fs-extra";
import { runGitClone } from "../lib/git";
import { getLocale } from "../locale";

export interface TempTemplateResult {
  type: "temp-local" | "temp-remote";
  path: string;
  label: string;
  cleanup?: () => Promise<void>;
}

function expandTilde(p: string): string {
  if (p.startsWith("~/") || p === "~") {
    return path.join(os.homedir(), p.slice(1));
  }
  return p;
}

function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export async function promptTempTemplate(
  context: string,
): Promise<TempTemplateResult | null> {
  const t = getLocale();

  const sourceType = await p.select({
    message: t.tempTemplate.selectSource(context),
    options: [
      { value: "temp-remote", label: t.tempTemplate.remote },
      { value: "temp-local", label: t.tempTemplate.local },
    ],
  });

  if (p.isCancel(sourceType)) return null;

  if (sourceType === "temp-local") {
    const inputPath = await p.text({
      message: t.tempTemplate.localPath.message,
      placeholder: t.tempTemplate.localPath.placeholder,
      validate(value) {
        const expandedPath = expandTilde(value.trim());
        if (!expandedPath) {
          return t.tempTemplate.localPath.emptyError;
        }
        return undefined;
      },
    });

    if (p.isCancel(inputPath)) return null;

    const expandedPath = expandTilde(inputPath.trim());
    if (!(await fs.pathExists(expandedPath))) {
      p.log.error(t.tempTemplate.pathNotExist(expandedPath));
      return null;
    }

    return {
      type: "temp-local",
      path: expandedPath,
      label: inputPath.trim(),
    };
  }

  const url = await p.text({
    message: t.tempTemplate.remoteUrl.message,
    placeholder: t.tempTemplate.remoteUrl.placeholder,
    validate(value) {
      if (!value.trim()) return t.tempTemplate.remoteUrl.emptyError;
      if (!isValidUrl(value.trim())) return t.tempTemplate.remoteUrl.invalidError;
      return undefined;
    },
  });

  if (p.isCancel(url)) return null;

  const ref = await p.text({
    message: t.tempTemplate.remoteRef.message,
    placeholder: t.tempTemplate.remoteRef.placeholder,
  });

  if (p.isCancel(ref)) return null;

  const resolvedRef = ref.trim() || "main";
  const tempDir = path.join(os.tmpdir(), `seele-starter-temp-${Date.now()}`);
  const spinner = p.spinner();
  spinner.start(t.tempTemplate.cloning(url.trim()));

  try {
    await runGitClone(url.trim(), tempDir, resolvedRef);
    spinner.stop(t.tempTemplate.cloneSuccess);
  } catch {
    await fs.remove(tempDir).catch(() => {});
    spinner.stop(t.tempTemplate.cloneFailed(url.trim()));

    const action = await p.select({
      message: t.tempTemplate.nextAction.message,
      options: [
        { value: "skip", label: t.tempTemplate.nextAction.skip },
        { value: "cancel", label: t.tempTemplate.nextAction.cancel },
      ],
    });

    if (p.isCancel(action) || action === "cancel") {
      p.cancel(t.tempTemplate.cancelled);
      process.exit(0);
    }

    return null;
  }

  return {
    type: "temp-remote",
    path: tempDir,
    label: `${url.trim()}@${resolvedRef}`,
    cleanup: async () => { await fs.remove(tempDir).catch(() => {}); },
  };
}
