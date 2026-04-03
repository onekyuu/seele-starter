import {
  DataFetchingOption,
  HttpClientOption,
  UILibraryOption,
} from "../types";
import { UserConfig } from "./validator";

interface AppliedTemplate {
  label: string;
  icon?: string;
  docs?: string;
}

interface SummaryOptions {
  uiLibrary: string;
  httpClient: string;
  dataFetching: string;
  addons: string[];
  userConfig: UserConfig;
  messages?: {
    appliedTemplates: string;
    noTemplatesApplied: string;
  };
}

function findTemplateMeta(
  value: string,
  type: "ui" | "httpClient" | "addons",
  userConfig: UserConfig,
): { label?: string; icon?: string; docs?: string } {
  const list = userConfig.customTemplates[type] ?? [];
  const found = list.find((item) => item.value === value);
  return found
    ? { label: found.label, icon: found.icon, docs: found.docs }
    : {};
}

export function buildAppliedSummary(options: SummaryOptions): string {
  const lines: string[] = [];

  const uiMeta = findTemplateMeta(options.uiLibrary, "ui", options.userConfig);
  if (options.uiLibrary !== UILibraryOption.None) {
    lines.push(`${uiMeta.icon ?? "•"} ${uiMeta.label ?? options.uiLibrary}`);
  }
  const httpMeta = findTemplateMeta(
    options.httpClient,
    "httpClient",
    options.userConfig,
  );
  if (options.httpClient !== HttpClientOption.Fetch) {
    lines.push(
      `${httpMeta.icon ?? "•"} ${httpMeta.label ?? options.httpClient}`,
    );
  }
  if (options.dataFetching !== DataFetchingOption.None) {
    lines.push(`• ${options.dataFetching}`);
  }
  for (const addon of options.addons) {
    const meta = findTemplateMeta(addon, "addons", options.userConfig);
    lines.push(`${meta.icon ?? "•"} ${meta.label ?? addon}`);
  }

  const labelApplied =
    options.messages?.appliedTemplates ?? "Applied templates:";
  const labelNone =
    options.messages?.noTemplatesApplied ?? "No templates applied.";
  if (lines.length === 0) return labelNone;
  return `${labelApplied}\n${lines.map((line) => `  ${line}`).join("\n")}`;
}
