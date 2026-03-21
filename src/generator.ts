import fs from "fs-extra";
import os from "os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  BuildToolOption,
  DataFetchingOption,
  HttpClientOption,
  PackageManagerOption,
  UILibraryOption,
} from "./types";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface GenerateOptions {
  projectName: string;
  buildTool: string;
  packageManager: PackageManagerOption;
  useTS: boolean;
  withInspector: boolean;
  dataFetching: DataFetchingOption;
  httpClient: HttpClientOption;
  uiLibrary: UILibraryOption;
}

export async function generate(options: GenerateOptions) {
  const { projectName, buildTool, withInspector } = options;
  const targetDir = path.resolve(process.cwd(), projectName);
  const templatePath = await buildFromModules(options);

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
    console.warn(
      "Inspector is not supported for Next.js. Skipping inspector setup.",
    );
  }
  if (buildTool === BuildToolOption.Vite) {
    await generateViteConfig(targetDir, { withInspector });
  } else if (buildTool === BuildToolOption.NextJS) {
    await generateNextConfig(targetDir, options);
  }
}

async function buildFromModules(options: GenerateOptions): Promise<string> {
  const { buildTool, useTS, uiLibrary, dataFetching, httpClient } = options;
  const tempDir = path.join(os.tmpdir(), `seele-starter-${Date.now()}`);
  const baseName = `${buildTool}-${useTS ? "ts" : "js"}`;
  const basePath = path.join(
    __dirname,
    `../templates/modules/base/${baseName}`,
  );
  await fs.copy(basePath, tempDir);

  if (uiLibrary !== UILibraryOption.None) {
    const nextjsVariant = path.join(
      __dirname,
      `../templates/modules/ui/${uiLibrary}-nextjs`,
    );
    const genericVariant = path.join(
      __dirname,
      `../templates/modules/ui/${uiLibrary}`,
    );
    const uiModulePath =
      buildTool === BuildToolOption.NextJS &&
      (await fs.pathExists(nextjsVariant))
        ? nextjsVariant
        : genericVariant;
    await mergeModule(tempDir, uiModulePath);
  }

  if (dataFetching !== DataFetchingOption.None) {
    const dataKey = `${dataFetching}-${httpClient}`;
    const nextjsVariant = path.join(
      __dirname,
      `../templates/modules/data-fetching/${dataFetching}-nextjs`,
    );
    const genericVariant = path.join(
      __dirname,
      `../templates/modules/data-fetching/${dataKey}`,
    );
    const dataModulePath =
      buildTool === BuildToolOption.NextJS &&
      (await fs.pathExists(nextjsVariant))
        ? nextjsVariant
        : genericVariant;
    await mergeModule(tempDir, dataModulePath);
  }

  return tempDir;
}

async function mergeModule(targetDir: string, modulePath: string) {
  await fs.copy(modulePath, targetDir, {
    overwrite: false,
    filter: (src) => !src.endsWith("package.json"),
  });

  const targetPkgPath = path.join(targetDir, "package.json");
  const modulePkgPath = path.join(modulePath, "package.json");
  /* v8 ignore next */
  if (await fs.pathExists(modulePkgPath)) {
    const targetPkg = await fs.readJSON(targetPkgPath);
    const modulePkg = await fs.readJSON(modulePkgPath);

    targetPkg.dependencies = {
      ...targetPkg.dependencies,
      ...modulePkg.dependencies,
    };
    targetPkg.devDependencies = {
      ...targetPkg.devDependencies,
      ...modulePkg.devDependencies,
    };
    await fs.writeJSON(targetPkgPath, targetPkg, { spaces: 2 });
  }
}

async function generateViteConfig(
  targetDir: string,
  options: { withInspector: boolean },
): Promise<void> {
  const configPath = path.join(targetDir, "vite.config.ts");
  const configContent = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
${options.withInspector ? "import { inspector } from '@react-dev-inspector/vite-plugin'" : ""}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),${
      options.withInspector
        ? `
    inspector({
      // 开发环境下按住 Ctrl/Cmd + Shift 并点击元素即可跳转到对应代码
    }),`
        : ""
    }
  ],
})
`;
  await fs.writeFile(configPath, configContent, "utf-8");
}

async function generateNextConfig(
  targetDir: string,
  options: GenerateOptions,
): Promise<void> {
  const configPath = path.join(targetDir, "next.config.js");
  const configContent = `/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  ${options.uiLibrary === UILibraryOption.TailwindCSS ? "// Tailwind CSS v4 configured via postcss.config.mjs and app/globals.css" : ""}
  ${options.uiLibrary === UILibraryOption.AntD ? "// Ant Design configured via app/layout.tsx" : ""}
}

module.exports = nextConfig
`;
  await fs.writeFile(configPath, configContent, "utf-8");
}
