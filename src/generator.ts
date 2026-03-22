import fs from "fs-extra";
import os from "os";
import path from "node:path";
import {
  BuildToolOption,
  CSSOption,
  DataFetchingOption,
  UILibraryOption,
  PackageManagerOption,
  HttpClientOption,
} from "./types";
import { UserConfig } from "./config/validator";
import { getLocale } from "./locale";
import type { LocaleConfig } from "./locales/types";
import { mergeModule } from "./lib/merge-module";
import { resolveTemplate } from "./lib/resolve-template";
import { applyTemplate } from "./lib/apply-template";
import { generateViteConfig, generateNextConfig } from "./lib/config-writers";

export interface GenerateOptions {
  projectName: string;
  buildTool: string;
  packageManager: PackageManagerOption;
  useTS: boolean;
  withInspector: boolean;
  dataFetching: DataFetchingOption;
  httpClient: HttpClientOption | string;
  cssOption: CSSOption;
  uiLibrary: UILibraryOption | string;
  addons: string[];
  userConfig: UserConfig;
  onTempDirCreated?: (tempDir: string) => void;
}

export async function generate(options: GenerateOptions) {
  const { projectName, buildTool, withInspector } = options;
  const t = getLocale();
  const targetDir = path.resolve(process.cwd(), projectName);
  const templatePath = await buildFromModules(options, t);
  options.onTempDirCreated?.(templatePath);

  try {
    await fs.ensureDir(targetDir);
    await fs.copy(templatePath, targetDir);

    const pkgPath = path.join(targetDir, "package.json");
    /* v8 ignore next */
    if (await fs.pathExists(pkgPath)) {
      const pkg = await fs.readJSON(pkgPath);
      pkg.name = projectName;
      await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
    }

    const gitignorePath = path.join(targetDir, "_gitignore");
    /* v8 ignore next */
    if (await fs.pathExists(gitignorePath)) {
      await fs.rename(gitignorePath, path.join(targetDir, ".gitignore"));
    }

    if (buildTool === BuildToolOption.NextJS && withInspector) {
      console.warn(t.generator.inspectorNotSupported);
    }

    if (buildTool === BuildToolOption.Vite) {
      await generateViteConfig(targetDir, { withInspector, cssOption: options.cssOption });
    } else if (buildTool === BuildToolOption.NextJS) {
      await generateNextConfig(targetDir, { uiLibrary: options.uiLibrary, cssOption: options.cssOption });
    }

    const emotionUILibraries: (UILibraryOption | string)[] = [UILibraryOption.MaterialUI];
    if (
      options.cssOption === CSSOption.TailwindCSS &&
      emotionUILibraries.includes(options.uiLibrary)
    ) {
      console.warn(t.css.tailwindEmotionConflict(options.uiLibrary));
    }
  } finally {
    await fs.rm(templatePath, { recursive: true, force: true });
  }
}

async function buildFromModules(
  options: GenerateOptions,
  t: LocaleConfig,
): Promise<string> {
  const { buildTool, useTS, uiLibrary, dataFetching, httpClient, addons, userConfig, cssOption } =
    options;
  const tempDir = path.join(os.tmpdir(), `seele-starter-${Date.now()}`);
  const baseName = `${buildTool}-${useTS ? "ts" : "js"}`;
  const basePath = path.join(
    import.meta.dirname,
    `../templates/modules/base/${baseName}`,
  );
  await fs.copy(basePath, tempDir);

  if (cssOption !== CSSOption.None) {
    const cssKey = `${cssOption}-${buildTool}`;
    const cssModulePath = path.join(
      import.meta.dirname,
      `../templates/modules/css/${cssKey}`,
    );
    if (await fs.pathExists(cssModulePath)) {
      await mergeModule(tempDir, cssModulePath, true);
    }
  }

  if (uiLibrary !== UILibraryOption.None) {
    const nextjsVariant = path.join(
      import.meta.dirname,
      `../templates/modules/ui/${uiLibrary}-nextjs`,
    );
    const genericVariant = path.join(
      import.meta.dirname,
      `../templates/modules/ui/${uiLibrary}`,
    );
    const uiModulePath =
      buildTool === BuildToolOption.NextJS && (await fs.pathExists(nextjsVariant))
        ? nextjsVariant
        : genericVariant;
    await mergeModule(tempDir, uiModulePath);
  }

  if (buildTool === BuildToolOption.Vite && options.withInspector) {
    const inspectorModulePath = path.join(
      import.meta.dirname,
      `../templates/modules/inspector`,
    );
    await mergeModule(tempDir, inspectorModulePath);
  }

  if (dataFetching !== DataFetchingOption.None) {
    const dataKey = `${dataFetching}-${httpClient}`;
    const nextjsVariant = path.join(
      import.meta.dirname,
      `../templates/modules/data-fetching/${dataFetching}-nextjs`,
    );
    const genericVariant = path.join(
      import.meta.dirname,
      `../templates/modules/data-fetching/${dataKey}`,
    );
    const dataModulePath =
      buildTool === BuildToolOption.NextJS && (await fs.pathExists(nextjsVariant))
        ? nextjsVariant
        : genericVariant;
    await mergeModule(tempDir, dataModulePath);
  }

  const messages = {
    depConflict: t.generator.depConflict,
    devDepConflict: t.generator.devDepConflict,
    scriptConflict: t.generator.scriptConflict,
  };

  for (const addon of addons) {
    const addonInfo = resolveTemplate(addon, "addons", userConfig, t.generator.templateNotFound);
    await applyTemplate(tempDir, addonInfo, addonInfo.type === "custom", messages);
  }

  return tempDir;
}
