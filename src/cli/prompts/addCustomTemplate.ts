import { LocaleConfig } from "../../locales/types";
import * as p from "@clack/prompts";
import fs from "fs-extra";
import os from "node:os";
import path from "node:path";
import { TemplateItem } from "../../config/validator";
import { fetchRemoteTemplate } from "../../remote/fetcher";
import { saveCustomTemplateToConfig, TemplateType } from "../../config/loader";

export interface AddCustomTemplateAnswers {
  shouldContinue: boolean;
}

export async function promptAddCustomTemplate(t: LocaleConfig, templateType: TemplateType): Promise<AddCustomTemplateAnswers> {
  const value = await p.text({
    message: t.addCustomTemplate.name.message,
    placeholder: t.addCustomTemplate.name.placeholder,
    validate: (value) => !value?.trim() ? t.addCustomTemplate.name.emptyError : undefined,
  })
  if (p.isCancel(value)) {
    return { shouldContinue: false };
  }

  const label = await p.text({
    message: t.addCustomTemplate.label.message,
    placeholder: t.addCustomTemplate.label.placeholder,
    validate: (value) => !value?.trim() ? t.addCustomTemplate.label.emptyError : undefined,
  })
  if (p.isCancel(label)) {
    return { shouldContinue: false };
  }

  const sourceType = await p.select({
    message: t.addCustomTemplate.sourceType.message,
    options: [
      { value: "remote", label: t.addCustomTemplate.sourceType.remote },
      { value: "local", label: t.addCustomTemplate.sourceType.local },
    ],
  })
  if (p.isCancel(sourceType)) {
    return { shouldContinue: false };
  }

  const templateItem: TemplateItem = {
    value: value.trim(),
    label: label.trim(),
  }

  if (sourceType === "local") {
    const localPath = await p.text({
      message: t.addCustomTemplate.localPath.message,
      placeholder: t.addCustomTemplate.localPath.placeholder,
      validate: (value) => !value?.trim() ? t.addCustomTemplate.localPath.emptyError : undefined,
    })
    if (p.isCancel(localPath)) {
      return { shouldContinue: false };
    }
    let expendedPath = localPath.trim();
    if (expendedPath.startsWith("~/") || expendedPath === "~") {
      expendedPath = path.join(os.homedir(), expendedPath.slice(1));
    }
    if (!(await fs.pathExists(expendedPath))) {
      p.log.error(t.addCustomTemplate.localPath.notExistError(expendedPath));
      return { shouldContinue: false };
    }
    templateItem.path = expendedPath;
  } else {
    const url = await p.text({
      message: t.addCustomTemplate.remoteUrl.message,
      placeholder: t.addCustomTemplate.remoteUrl.placeholder,
      validate(value) {
          if (!value?.trim()) return t.addCustomTemplate.remoteUrl.emptyError;
          try {
            new URL(value.trim());
            return undefined;
          } catch {
            return t.addCustomTemplate.remoteUrl.invalidError;
          }
      },
    })
    if (p.isCancel(url)) {
      return { shouldContinue: false };
    }
    const ref = await p.text({
      message: t.addCustomTemplate.remoteRef.message,
      placeholder: t.addCustomTemplate.remoteRef.placeholder,
    })
    if (p.isCancel(ref)) {
      return { shouldContinue: false };
    }

    const resolvedRef = ref.trim() || "main";
    const spinner = p.spinner();
    spinner.start(t.addCustomTemplate.remote.cloning(url.trim()));
    try {
      const cachedPath = await fetchRemoteTemplate(
      {type: "git", url: url.trim(), tag: resolvedRef},
      label.trim(),
      );
      spinner.stop(t.addCustomTemplate.remote.cloneSuccess);

      templateItem.source = {
        type: "git",
        url: url.trim(),
        tag: resolvedRef,
      }
      templateItem.path = cachedPath;
    } catch (error) {
      spinner.stop(t.addCustomTemplate.remote.cloneFailed((error as Error).message));
      return { shouldContinue: false };
    }
  }

  const savingSpinner = p.spinner();
  savingSpinner.start(t.addCustomTemplate.saving);
  try {
    await saveCustomTemplateToConfig(templateType, templateItem);
    savingSpinner.stop(t.addCustomTemplate.saveSuccess);
  } catch (error) {
    savingSpinner.stop()
    p.log.error(t.addCustomTemplate.saveFailed((error as Error).message));
    return { shouldContinue: false };
  }

  return { shouldContinue: true };
}
