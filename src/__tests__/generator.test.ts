import { randomUUID } from "node:crypto";
import { describe } from "vitest";
import {
  BuildToolOption,
  CSSOption,
  DataFetchingOption,
  HttpClientOption,
  PackageManagerOption,
  UILibraryOption,
} from "../types";
import path from "node:path";
import os from "node:os";
import fs from "fs-extra";
import { generate } from "../generator";
import { en } from "../locales/en/en";

const baseOptions = {
  projectName: "test-project",
  buildTool: BuildToolOption.Vite,
  packageManager: PackageManagerOption.NPM,
  useTS: true,
  withInspector: false,
  dataFetching: DataFetchingOption.None,
  httpClient: HttpClientOption.Fetch,
  cssOption: CSSOption.None,
  uiLibrary: UILibraryOption.None,
  addons: [],
  userConfig: {
    version: "1.0.0",
    customTemplates: { ui: [], httpClient: [], addons: [] },
  },
};

describe("generate()", () => {
  let tempDir: string;
  beforeEach(async () => {
    tempDir = path.join(os.tmpdir(), `seele-test-${randomUUID()}`);
    await fs.ensureDir(tempDir);
    process.chdir(tempDir);
  });
  afterEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it("Should Create target Dir", async () => {
    await generate(baseOptions);
    expect(await fs.pathExists(path.join(tempDir, "test-project"))).toBe(true);
  });
  it("Should replace placeholder in package.json", async () => {
    await generate(baseOptions);
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    expect(pkg.name).toBe("test-project");
  });
  it("Should replace _gitignore to .gitignore", async () => {
    await generate(baseOptions);
    const projectDir = path.join(tempDir, "test-project");
    expect(await fs.pathExists(path.join(projectDir, ".gitignore"))).toBe(true);
    expect(await fs.pathExists(path.join(projectDir, "_gitignore"))).toBe(
      false,
    );
  });

  it("Should generate vite.config.ts when buildTool is Vite", async () => {
    await generate(baseOptions);
    const configPath = path.join(tempDir, "test-project", "vite.config.ts");
    expect(await fs.pathExists(configPath)).toBe(true);
  });
  it("vite.config.ts should contain inspector import when withInspector is true", async () => {
    await generate({ ...baseOptions, withInspector: true });
    const configPath = path.join(tempDir, "test-project", "vite.config.ts");
    const content = await fs.readFile(configPath, "utf-8");
    expect(content).toContain("inspectorPkg");
  });
  it("vite.config.ts should not contain inspector import when withInspector is false", async () => {
    await generate({ ...baseOptions, withInspector: false });
    const configPath = path.join(tempDir, "test-project", "vite.config.ts");
    const content = await fs.readFile(configPath, "utf-8");
    expect(content).not.toContain("inspectorPkg");
  });
  it("package.json should contain @react-dev-inspector/vite-plugin in devDependencies when withInspector is true", async () => {
    await generate({ ...baseOptions, withInspector: true });
    const pkg = await fs.readJSON(path.join(tempDir, "test-project", "package.json"));
    expect(Object.keys(pkg.devDependencies ?? {})).toContain("@react-dev-inspector/vite-plugin");
  });
  it("package.json should NOT contain @react-dev-inspector/vite-plugin when withInspector is false", async () => {
    await generate({ ...baseOptions, withInspector: false });
    const pkg = await fs.readJSON(path.join(tempDir, "test-project", "package.json"));
    expect(Object.keys(pkg.devDependencies ?? {})).not.toContain("@react-dev-inspector/vite-plugin");
  });
  it("Should generate next.config.ts when buildTool is Next", async () => {
    await generate({ ...baseOptions, buildTool: BuildToolOption.NextJS });
    const configPath = path.join(tempDir, "test-project", "next.config.ts");
    expect(await fs.pathExists(configPath)).toBe(true);
  }, 30000);
  it("Should print warning when withInspector is true and buildTool is NextJS", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      withInspector: true,
    });
    expect(warnSpy).toHaveBeenCalledWith(en.generator.inspectorNotSupported);
    warnSpy.mockRestore();
  }, 30000);
  it("Should use JS template when useTS is false", async () => {
    await generate({ ...baseOptions, useTS: false });
    expect(await fs.pathExists(path.join(tempDir, "test-project"))).toBe(true);
    expect(
      await fs.pathExists(path.join(tempDir, "test-project", "tsconfig.json")),
    ).toBe(false);
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    expect(pkg.devDependencies).not.toHaveProperty("typescript");
    expect(pkg.name).toBe("test-project");
  });
  it("Should generate next.config.mjs when buildTool is NextJS and useTS is false", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      useTS: false,
    });
    expect(
      await fs.pathExists(path.join(tempDir, "test-project", "next.config.mjs")),
    ).toBe(true);
  }, 30000);
  it("Should print Tailwind+Emotion conflict warning when cssOption is TailwindCSS and uiLibrary is MaterialUI", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    await generate({
      ...baseOptions,
      cssOption: CSSOption.TailwindCSS,
      uiLibrary: UILibraryOption.MaterialUI,
    });
    expect(warnSpy).toHaveBeenCalledWith(
      en.css.tailwindEmotionConflict(UILibraryOption.MaterialUI),
    );
    warnSpy.mockRestore();
  });
  it("Should NOT print Tailwind+Emotion conflict warning when cssOption is not TailwindCSS", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    await generate({
      ...baseOptions,
      cssOption: CSSOption.Sass,
      uiLibrary: UILibraryOption.MaterialUI,
    });
    expect(warnSpy).not.toHaveBeenCalledWith(
      expect.stringContaining("Emotion"),
    );
    warnSpy.mockRestore();
  });
  it("vite.config.ts should have inspector and tailwind imports on separate lines when both are enabled", async () => {
    await generate({ ...baseOptions, withInspector: true, cssOption: CSSOption.TailwindCSS });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "vite.config.ts"),
      "utf-8",
    );
    const lines = content.split('\n');
    const inspectorLine = lines.findIndex(l => l.includes('@react-dev-inspector/vite-plugin'));
    const tailwindLine = lines.findIndex(l => l.includes('@tailwindcss/vite'));
    expect(inspectorLine).toBeGreaterThanOrEqual(0);
    expect(tailwindLine).toBeGreaterThanOrEqual(0);
    expect(inspectorLine).not.toBe(tailwindLine);
  });
});
