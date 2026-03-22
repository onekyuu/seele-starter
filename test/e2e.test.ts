import { BuildToolOption, CSSOption, DataFetchingOption, HttpClientOption, PackageManagerOption, UILibraryOption } from "../src/types";
import { describe } from "vitest";
import path from "node:path";
import os from "node:os";
import fs from "fs-extra";
import { generate } from "../src/generator";

const testCases = [
  {
    name: "vite-ts-tailwind-tanstack",
    options: {
      projectName: "test-vite-ts-tailwind-tanstack",
      buildTool: BuildToolOption.Vite,
      packageManager: PackageManagerOption.NPM,
      useTS: true,
      withInspector: false,
      dataFetching: DataFetchingOption.TanstackQuery,
      httpClient: HttpClientOption.Fetch,
      cssOption: CSSOption.TailwindCSS,
      uiLibrary: UILibraryOption.None,
      addons: [],
      userConfig: { version: "1.0.0", customTemplates: { ui: [], httpClient: [], addons: [] } },
    },
    expected: ["package.json", "vite.config.ts", "tsconfig.json", ".gitignore"]
  },
  {
    name: "nextjs-ts-none-none",
    options: {
      projectName: "test-nextjs-ts",
      buildTool: BuildToolOption.NextJS,
      packageManager: PackageManagerOption.NPM,
      useTS: true,
      withInspector: false,
      dataFetching: DataFetchingOption.None,
      httpClient: HttpClientOption.Fetch,
      cssOption: CSSOption.None,
      uiLibrary: UILibraryOption.None,
      addons: [],
      userConfig: { version: "1.0.0", customTemplates: { ui: [], httpClient: [], addons: [] } },
    },
    expected: ["package.json", "next.config.js", ".gitignore"]
  },
]

describe("End-to-End Test", () => {
  let tempDir: string;
  beforeAll(async () => {
    tempDir = path.join(os.tmpdir(), `seele-e2e-test-${Date.now()}`);
    await fs.ensureDir(tempDir);
    process.chdir(tempDir);
  })
  afterAll(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  })

  for (const tc of testCases) {
    it(`[${tc.name}] Should generate expected files`, async () => {
      await generate(tc.options);
      const projectDir = path.join(tempDir, tc.options.projectName);
      for (const file of tc.expected) {
        expect(await fs.pathExists(path.join(projectDir, file)), `Missing file: ${file}`).toBe(true);
      }
    })

    it(`[${tc.name}] Should replace placeholder to project name in package.json`, async () => {
      const pkg = await fs.readJSON(
        path.join(tempDir, tc.options.projectName, "package.json"),
      );
      expect(pkg.name).toBe(tc.options.projectName);
    })
  }
})
