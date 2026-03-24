import path from "node:path";
import os from "node:os";
import fs from "fs-extra";
import { ConfigSchema, TemplateSource, type UserConfig } from "./validator";
import * as p from "@clack/prompts";
import { getLocale } from "../locale";
import { fetchRemoteTemplate } from "../remote/fetcher";

const EMPYT_CONFIG: UserConfig = {
  version: "1.0.0",
  customTemplates: {
    ui: [],
    httpClient: [],
    addons: [],
  },
};

function expandTilde(filePath: string): string {
  if (filePath.startsWith("~/") || filePath === "~") {
    return path.join(os.homedir(), filePath.slice(1));
  }
  return filePath;
}

async function filterValidTemplate(config: UserConfig): Promise<UserConfig> {
  async function filterList<
    T extends {
      value: string;
      path?: string;
      source?: TemplateSource;
      label: string;
    },
  >(list: T[], typeName: string): Promise<T[]> {
    const results: T[] = [];
    for (const template of list) {
      if (template.source) {
        try {
          const cachedPath = await fetchRemoteTemplate(template.source, template.label)
          results.push({ ...template, path: cachedPath });
        } catch (error) {
          p.log.warn(getLocale().config.fetchTemplateFailed(template.label, typeName, (error as Error).message));
        }
        continue;
      }

      if (template.path) {
        const expandedPath = expandTilde(template.path);
        if (await fs.pathExists(expandedPath)) {
          results.push({ ...template, path: expandedPath });
        } else {
          p.log.warn(
            getLocale().config.templatePathNotExist(template.value, typeName),
          );
        }
      }
    }
    return results;
  }

  return {
    ...config,
    customTemplates: {
      ui: await filterList(config.customTemplates.ui ?? [], "ui"),
      httpClient: await filterList(
        config.customTemplates.httpClient ?? [],
        "httpClient",
      ),
      addons: await filterList(config.customTemplates.addons ?? [], "addons"),
    },
  };
}

export async function loadConfig(): Promise<UserConfig> {
  const configPath = path.join(os.homedir(), ".seele-starter", "config.json");
  if (!(await fs.pathExists(configPath))) {
    return EMPYT_CONFIG;
  }
  let raw: unknown;
  try {
    raw = await fs.readJSON(configPath);
  } catch {
    p.log.warn(getLocale().config.parseError(configPath));
    return EMPYT_CONFIG;
  }

  const result = ConfigSchema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  • ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    p.log.warn(getLocale().config.invalidFormat(configPath, issues));
    return EMPYT_CONFIG;
  }

  return await filterValidTemplate(result.data);
}
