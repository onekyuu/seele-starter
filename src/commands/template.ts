import { clearAllCache, listCacheEntries, removeCache } from "../remote/cache";
import * as p from "@clack/prompts";
import fs from "fs-extra";
import { TemplateSource } from "../config/validator";
import { fetchRemoteTemplate } from "../remote/fetcher";
import { getLocale } from "../locale";
import type { TemplateType } from "../config/loader";
import { promptAddCustomTemplate } from "../cli/prompts/addCustomTemplate";

export async function templateAdd(): Promise<void> {
  const t = getLocale();

  const category = await p.select({
    message: t.cli.template.add.selectCategory,
    options: [
      { value: "ui" as TemplateType, label: t.cli.template.add.ui },
      {
        value: "httpClient" as TemplateType,
        label: t.cli.template.add.httpClient,
      },
      { value: "addons" as TemplateType, label: t.cli.template.add.addons },
    ],
  });

  if (p.isCancel(category)) {
    p.cancel(t.cli.template.add.cancelled);
    return;
  }

  const result = await promptAddCustomTemplate(t, category as TemplateType);
  if (result.shouldContinue) {
    p.log.success(t.cli.template.add.success);
  } else {
    p.cancel(t.cli.template.add.cancelled);
  }
}

export async function templateList(): Promise<void> {
  const t = getLocale();
  const entries = await listCacheEntries();
  if (entries.length === 0) {
    p.log.info(t.cli.template.list.noCachedTemplates);
    return;
  }

  const lines: string[] = [];
  for (const entry of entries) {
    if (await fs.pathExists(entry.metaPath)) {
      const meta = (await fs.readJSON(entry.metaPath)) as {
        label: string;
        source: TemplateSource;
        cachedAt: string;
      };
      const ref = meta.source.tag ?? meta.source.branch ?? "main";
      lines.push(
        `• ${meta.label}\n` +
          `  ${t.cli.template.list.source}: ${meta.source.url} (${ref})\n` +
          `  ${t.cli.template.list.cachedAt}: ${new Date(meta.cachedAt).toLocaleString()}\n` +
          `  ${t.cli.template.list.localPath}: ${entry.path}`,
      );
    } else {
      lines.push(
        `• [${t.cli.template.list.unknownTemplate}] key=${entry.key}\n  ${t.cli.template.list.path}: ${entry.path}`,
      );
    }
  }
  p.note(lines.join("\n\n"), t.cli.template.list.cachedTemplatesTitle);
}

export async function templateUpdate(targetLabel?: string): Promise<void> {
  const t = getLocale();
  const entries = await listCacheEntries();

  if (entries.length === 0) {
    p.log.info(t.cli.template.update.noCachedTemplates);
    return;
  }

  for (const entry of entries) {
    if (!(await fs.pathExists(entry.metaPath))) continue;

    const meta = (await fs.readJSON(entry.metaPath)) as {
      label: string;
      source: TemplateSource;
      cachedAt: string;
    };

    if (targetLabel && meta.label !== targetLabel) continue;

    try {
      await fetchRemoteTemplate(meta.source, meta.label, true);
      p.log.success(`${t.cli.template.update.updated}${meta.label}`);
    } catch (error) {
      p.log.warn(
        t.cli.template.update.updateFailed(
          meta.label,
          (error as Error).message,
        ),
      );
    }
  }
}

export async function templateRemove(targetLabel: string): Promise<void> {
  const t = getLocale();
  const entries = await listCacheEntries();

  for (const entry of entries) {
    if (!(await fs.pathExists(entry.metaPath))) continue;
    const meta = (await fs.readJSON(entry.metaPath)) as { label: string };

    if (meta.label === targetLabel) {
      await removeCache(entry.key);
      p.log.success(`${t.cli.template.remove.deleted}${targetLabel}`);
      return;
    }
  }

  p.log.warn(t.cli.template.remove.notFound(targetLabel));
}

export async function cacheClean(): Promise<void> {
  const t = getLocale();
  const confirm = await p.confirm({
    message: t.cli.cache.clean.confirmMessage,
    initialValue: false,
  });

  if (p.isCancel(confirm) || !confirm) {
    p.cancel(t.cli.cache.clean.cancelled);
    return;
  }

  await clearAllCache();
  p.log.success(t.cli.cache.clean.cleaned);
}
