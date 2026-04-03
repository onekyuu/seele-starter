import fs from "fs-extra";
import path from "node:path";
import { UserConfig } from "../config/validator";

export interface TemplateInfo {
  type: "builtin" | "custom";
  path: string;
  url?: string
}

export function resolveTemplate(
  value: string,
  type: "ui" | "httpClient" | "addons",
  userConfig: UserConfig,
  templateNotFound: (type: string, value: string) => string,
): TemplateInfo {
  const builtinPath = path.join(
    import.meta.dirname,
    `../../templates/modules/${type}/${value}`,
  );
  if (fs.existsSync(builtinPath)) {
    return { type: "builtin", path: builtinPath };
  }

  const customList = userConfig.customTemplates[type] ?? [];
  const custom = customList.find((t) => t.value === value);
  if (custom) {
    return { type: "custom", path: custom.path ?? "", url: custom.source?.url };
  }

  throw new Error(templateNotFound(type, value));
}
