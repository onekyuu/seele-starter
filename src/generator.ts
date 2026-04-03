import fs from "fs-extra";
import os from "os";
import path from "node:path";
import { randomUUID } from "node:crypto";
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
import { VERSIONS } from "./config/versions";
import { mergeModule } from "./lib/merge-module";
import { resolveTemplate } from "./lib/resolve-template";
import { applyTemplate } from "./lib/apply-template";
import {
  generateViteConfig,
  generateNextConfig,
  generateNextLayout,
} from "./lib/config-writers";
import {
  cleanupTSOrJSFiles,
  cleanupFrameworkFiles,
} from "./lib/project-cleaner";
import { generateProvidersFile } from "./lib/compose-providers";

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
      await generateViteConfig(targetDir, {
        withInspector,
        cssOption: options.cssOption,
      });
      if (options.cssOption === CSSOption.TailwindCSS) {
        const pkgPath = path.join(targetDir, "package.json");
        const pkg = await fs.readJSON(pkgPath);
        if (pkg.devDependencies) {
          pkg.devDependencies["@tailwindcss/vite"] =
            VERSIONS.css.tailwindcssVite;
          await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        }
      }
    }

    // Fix shadcn/ui components.json CSS path for Next.js projects.
    // The module template points to src/index.css (correct for Vite), but
    // Next.js uses src/app/globals.css.
    if (
      buildTool === BuildToolOption.NextJS &&
      options.uiLibrary === UILibraryOption.Shadcn
    ) {
      const componentsJsonPath = path.join(targetDir, "components.json");
      /* v8 ignore next */
      if (await fs.pathExists(componentsJsonPath)) {
        const componentsJson = await fs.readJSON(componentsJsonPath);
        if (componentsJson.tailwind?.css) {
          componentsJson.tailwind.css = "src/app/globals.css";
          await fs.writeJSON(componentsJsonPath, componentsJson, { spaces: 2 });
        }
      }
    }

    if (buildTool === BuildToolOption.NextJS) {
      await generateNextConfig(targetDir, {
        uiLibrary: options.uiLibrary,
        cssOption: options.cssOption,
      });
      if (options.cssOption === CSSOption.TailwindCSS) {
        const pkgPath = path.join(targetDir, "package.json");
        const pkg = await fs.readJSON(pkgPath);
        if (pkg.devDependencies) {
          pkg.devDependencies["@tailwindcss/postcss"] =
            VERSIONS.css.tailwindcssPostcss;
          await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
        }
      }
    }

    const emotionUILibraries: (UILibraryOption | string)[] = [
      UILibraryOption.MaterialUI,
    ];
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
  const {
    buildTool,
    useTS,
    uiLibrary,
    dataFetching,
    httpClient,
    addons,
    userConfig,
    cssOption,
  } = options;
  const tempDir = path.join(os.tmpdir(), `seele-starter-${randomUUID()}`);
  const baseName = `${buildTool}-${useTS ? "ts" : "js"}`;
  const basePath = path.join(
    import.meta.dirname,
    `../templates/modules/base/${baseName}`,
  );
  await fs.copy(basePath, tempDir);

  if (dataFetching !== DataFetchingOption.None) {
    const dataModulePath = path.join(
      import.meta.dirname,
      `../templates/modules/data-fetching/${dataFetching}`,
    );
    if (await fs.pathExists(dataModulePath)) {
      await mergeModule(tempDir, dataModulePath, true);
    }
  }

  if (httpClient) {
    const httpModulePath = path.join(
      import.meta.dirname,
      `../templates/modules/http-client/${httpClient}`,
    );
    if (await fs.pathExists(httpModulePath)) {
      await mergeModule(tempDir, httpModulePath, true);
    }
  }

  if (cssOption !== CSSOption.None) {
    const cssModulePath = path.join(
      import.meta.dirname,
      `../templates/modules/css/${cssOption}`,
    );
    if (await fs.pathExists(cssModulePath)) {
      await mergeModule(tempDir, cssModulePath, true);
    }
  }

  if (uiLibrary !== UILibraryOption.None) {
    const uiModulePath = path.join(
      import.meta.dirname,
      `../templates/modules/ui/${uiLibrary}`,
    );
    if (await fs.pathExists(uiModulePath)) {
      await mergeModule(tempDir, uiModulePath, true);
    }
  }

  if (buildTool === BuildToolOption.Vite && options.withInspector) {
    const inspectorModulePath = path.join(
      import.meta.dirname,
      `../templates/modules/inspector`,
    );
    await mergeModule(tempDir, inspectorModulePath, true);
  }

  const messages = {
    depConflict: t.generator.depConflict,
    devDepConflict: t.generator.devDepConflict,
    scriptConflict: t.generator.scriptConflict,
  };

  for (const addon of addons) {
    const addonInfo = resolveTemplate(
      addon,
      "addons",
      userConfig,
      t.generator.templateNotFound,
    );
    await applyTemplate(
      tempDir,
      addonInfo,
      addonInfo.type === "custom",
      messages,
    );
  }

  await cleanupTSOrJSFiles(tempDir, useTS);
  await cleanupFrameworkFiles(
    tempDir,
    buildTool,
    options.cssOption,
    options.uiLibrary,
  );

  // Generate the provider composition file (src/providers.tsx or .jsx).
  // This always runs — if no providers are needed it emits a passthrough component.
  // Both the Vite main.tsx and the Next.js layout.tsx import from this file.
  await generateProvidersFile(tempDir, {
    buildTool,
    dataFetching,
    uiLibrary,
    useTS,
  });

  // Generate the Next.js root layout (src/app/layout.tsx or .js).
  // This replaces whatever layout came from the base template or UI modules.
  if (buildTool === BuildToolOption.NextJS) {
    await generateNextLayout(tempDir, { uiLibrary, useTS });
  }

  return tempDir;
}
