import fs from "fs-extra";
import path from "node:path";
import { BuildToolOption, CSSOption, UILibraryOption } from "../types";
import { VERSIONS } from "../config/versions";

export async function walkDir(dir: string): Promise<string[]> {
  const files: string[] = [];
  if (!(await fs.pathExists(dir))) return files;

  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkDir(fullPath)));
    } else {
      files.push(fullPath);
    }
  }
  return files;
}

export async function cleanupTSOrJSFiles(dir: string, useTS: boolean) {
  const files = await walkDir(dir);
  for (const file of files) {
    const ext = path.extname(file);
    const dirName = path.dirname(file);
    const baseName = path.basename(file, ext);

    if (useTS) {
      if (ext === ".jsx") {
        await fs.rm(file, { force: true });
      } else if (ext === ".js") {
        const hasTS =
          (await fs.pathExists(path.join(dirName, `${baseName}.ts`))) ||
          (await fs.pathExists(path.join(dirName, `${baseName}.tsx`)));
        if (hasTS) await fs.rm(file, { force: true });
      }
    } else {
      if (ext === ".tsx" || (ext === ".ts" && !file.endsWith(".d.ts"))) {
        await fs.rm(file, { force: true });
      }
    }
  }
}

export async function cleanupFrameworkFiles(
  dir: string,
  buildTool: string,
  cssOption?: CSSOption,
  uiLibrary?: UILibraryOption | string,
) {
  if (buildTool === BuildToolOption.Vite) {
    // Remove src/app/ for all Vite projects — this is the Next.js App Router
    // directory and has no meaning in a Vite project.  AntdRegistry lives
    // inside src/app/ in the module template and is only needed for Next.js
    // SSR style flushing; Vite projects use ConfigProvider directly.
    const appDir = path.join(dir, "src/app");
    if (await fs.pathExists(appDir)) {
      await fs.rm(appDir, { recursive: true, force: true });
    }
    // Belt-and-suspenders: remove any AntdRegistry that landed at src/ root
    const antdRegistry = path.join(dir, "src/AntdRegistry.tsx");
    const antdRegistryJs = path.join(dir, "src/AntdRegistry.jsx");
    if (await fs.pathExists(antdRegistry))
      await fs.rm(antdRegistry, { force: true });
    if (await fs.pathExists(antdRegistryJs))
      await fs.rm(antdRegistryJs, { force: true });
    if (cssOption === CSSOption.TailwindCSS) {
      const postcssConfig = path.join(dir, "postcss.config.mjs");
      if (await fs.pathExists(postcssConfig)) {
        await fs.rm(postcssConfig, { force: true });
      }
    }
  } else if (buildTool === BuildToolOption.NextJS) {
    const viteFiles = [
      "src/main.tsx",
      "src/main.jsx",
      "src/App.tsx",
      "src/App.jsx",
      "src/index.css",
      "src/App.css",
    ];
    for (const file of viteFiles) {
      const fullPath = path.join(dir, file);
      if (await fs.pathExists(fullPath)) {
        await fs.rm(fullPath, { force: true });
      }
    }

    const pkgPath = path.join(dir, "package.json");
    if (await fs.pathExists(pkgPath)) {
      const pkg = await fs.readJSON(pkgPath);
      let modified = false;
      if (pkg.devDependencies?.["@tailwindcss/vite"]) {
        delete pkg.devDependencies["@tailwindcss/vite"];
        pkg.devDependencies["@tailwindcss/postcss"] =
          VERSIONS.css.tailwindcssPostcss;
        modified = true;
      }
      if (modified) {
        await fs.writeJSON(pkgPath, pkg, { spaces: 2 });
      }
    }
  }
}
