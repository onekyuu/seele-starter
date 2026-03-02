import fs from "fs-extra";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  DataFetchingOption,
  HttpClientOption,
  PackageManagerOption,
  UILibraryOption,
} from "./locales/types";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface GenerateOptions {
  projectName: string;
  packageManager: PackageManagerOption;
  useTS: boolean;
  withInspector: boolean;
  dataFetching: DataFetchingOption;
  httpClient: HttpClientOption;
  uiLibrary: UILibraryOption;
}

export async function generate(options: GenerateOptions) {
  const { projectName, packageManager, useTS, withInspector } = options;
  const targetDir = path.resolve(process.cwd(), projectName);
  const templateDir = path.resolve(__dirname, "../templates/react/");

  try {
    await fs.ensureDir(targetDir);
    await fs.copy(templateDir, targetDir);
    const pkgPath = path.join(targetDir, "package.json");
    if (await fs.pathExists(pkgPath)) {
      const pkg = await fs.readJson(pkgPath);
      pkg.name = projectName;

      await fs.writeJson(pkgPath, pkg, { spaces: 2 });
    }
    const gitignorePath = path.join(targetDir, "_gitignore");
    if (await fs.pathExists(gitignorePath)) {
      await fs.rename(gitignorePath, path.join(targetDir, ".gitignore"));
    }
  } catch (error) {
    console.error("Error generating project:", error);
    process.exit(1);
  }
}
