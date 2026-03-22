import fs from "fs-extra";
import path from "node:path";

export async function mergeModule(
  targetDir: string,
  modulePath: string,
  overwrite = false,
): Promise<void> {
  await fs.copy(modulePath, targetDir, {
    overwrite,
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
