import fs from "fs-extra";
import path from "node:path";
import micromatch from "micromatch";
import { TemplateInfo } from "./resolve-template";
import { mergeModule } from "./merge-module";

interface TemplateMeta {
  files?: { copy?: string[]; ignore?: string[] };
  hooks?: { postGenerate?: string[] };
}

export async function applyTemplate(
  targetDir: string,
  template: TemplateInfo,
  overwrite: boolean,
  messages: {
    depConflict: (pkg: string, from: string, to: string) => string;
    devDepConflict: (pkg: string, from: string, to: string) => string;
    scriptConflict: (script: string, existing: string) => string;
  },
): Promise<void> {
  const templatePath = template.path;
  const metaPath = path.join(templatePath, "template.json");
  let meta: TemplateMeta | null = null;
  if (await fs.pathExists(metaPath)) {
    meta = await fs.readJSON(metaPath);
  }

  const filesToCopy = meta?.files?.copy ?? ["src"];
  const ignorePatterns = meta?.files?.ignore ?? [];

  for (const relativePath of filesToCopy) {
    const srcPath = path.join(templatePath, relativePath);
    const destPath = path.join(targetDir, relativePath);
    if (await fs.pathExists(srcPath)) {
      await fs.copy(srcPath, destPath, {
        overwrite,
        filter: (src) => {
          if (ignorePatterns.length === 0) return true;
          const relative = path.relative(templatePath, src);
          return !micromatch.isMatch(relative, ignorePatterns, { dot: true });
        },
      });
    }
  }

  const partialPath = path.join(templatePath, "package.json.partial");
  const pkgPath = path.join(templatePath, "package.json");
  if (await fs.pathExists(partialPath)) {
    await mergePackageJsonPartial(targetDir, partialPath, messages);
  } else if (await fs.pathExists(pkgPath)) {
    await mergeModule(targetDir, templatePath);
  }

  const envSrc = path.join(templatePath, ".env.example");
  const envDest = path.join(targetDir, ".env.example");
  if (await fs.pathExists(envSrc)) {
    await fs.copy(envSrc, envDest, { overwrite });
  }

  if (meta?.hooks?.postGenerate) {
    for (const msg of meta.hooks.postGenerate) {
      console.log(msg);
    }
  }
}

async function mergePackageJsonPartial(
  targetDir: string,
  partialPath: string,
  messages: {
    depConflict: (pkg: string, from: string, to: string) => string;
    devDepConflict: (pkg: string, from: string, to: string) => string;
    scriptConflict: (script: string, existing: string) => string;
  },
): Promise<void> {
  const targetPkgPath = path.join(targetDir, "package.json");
  const targetPkg = await fs.readJSON(targetPkgPath);
  const partialPkg = await fs.readJSON(partialPath);

  for (const [pkg, version] of Object.entries(
    (partialPkg.dependencies ?? {}) as Record<string, string>,
  )) {
    if (targetPkg.dependencies?.[pkg] && targetPkg.dependencies[pkg] !== version) {
      console.warn(messages.depConflict(pkg, targetPkg.dependencies[pkg], version));
    }
  }
  targetPkg.dependencies = {
    ...targetPkg.dependencies,
    ...partialPkg.dependencies,
  };

  for (const [pkg, version] of Object.entries(
    (partialPkg.devDependencies ?? {}) as Record<string, string>,
  )) {
    if (targetPkg.devDependencies?.[pkg] && targetPkg.devDependencies[pkg] !== version) {
      console.warn(messages.devDepConflict(pkg, targetPkg.devDependencies[pkg], version));
    }
  }
  targetPkg.devDependencies = {
    ...targetPkg.devDependencies,
    ...partialPkg.devDependencies,
  };

  if (partialPkg.scripts) {
    targetPkg.scripts = targetPkg.scripts ?? {};
    for (const [script, cmd] of Object.entries(
      partialPkg.scripts as Record<string, string>,
    )) {
      if (targetPkg.scripts[script]) {
        console.warn(messages.scriptConflict(script, targetPkg.scripts[script]));
      } else {
        targetPkg.scripts[script] = cmd;
      }
    }
  }

  await fs.writeJSON(targetPkgPath, targetPkg, { spaces: 2 });
}
