import { describe } from "vitest";
import {
  BuildToolOption,
  CSSOption,
  DataFetchingOption,
  HttpClientOption,
  PackageManagerOption,
  UILibraryOption,
} from "./types";
import path from "node:path";
import os from "node:os";
import fs from "fs-extra";
import { generate } from "./generator";
import { en } from "./locales/en/en";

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
    tempDir = path.join(os.tmpdir(), `seele-test-${Date.now()}`);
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
    expect(content).toContain("@react-dev-inspector/vite-plugin");
  });
  it("vite.config.ts should not contain inspector import when withInspector is false", async () => {
    await generate({ ...baseOptions, withInspector: false });
    const configPath = path.join(tempDir, "test-project", "vite.config.ts");
    const content = await fs.readFile(configPath, "utf-8");
    expect(content).not.toContain("@react-dev-inspector/vite-plugin");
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
  it("Should generate next.config.js when buildTool is Next", async () => {
    await generate({ ...baseOptions, buildTool: BuildToolOption.NextJS });
    const configPath = path.join(tempDir, "test-project", "next.config.js");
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
  it("Should generate next.config.js when buildTool is NextJS and useTS is false", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      useTS: false,
    });
    expect(
      await fs.pathExists(path.join(tempDir, "test-project", "next.config.js")),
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

describe("Module Merge: deps in package.json", () => {
  let tempDir: string;
  beforeEach(async () => {
    tempDir = path.join(os.tmpdir(), `seele-test-${Date.now()}`);
    await fs.ensureDir(tempDir);
    process.chdir(tempDir);
  });
  afterEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it("Should contain tailwindcss deps when cssOption is TailwindCSS", async () => {
    await generate({ ...baseOptions, cssOption: CSSOption.TailwindCSS });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    expect(
      Object.keys(pkg.devDependencies ?? pkg.dependencies ?? {}),
    ).toContain("tailwindcss");
  });
  it("Should contain @tanstack/react-query deps when dataFetching is TanstackQuery", async () => {
    await generate({
      ...baseOptions,
      dataFetching: DataFetchingOption.TanstackQuery,
      httpClient: HttpClientOption.Fetch,
    });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    expect(Object.keys(pkg.dependencies ?? {})).toContain(
      "@tanstack/react-query",
    );
  });
  it("Should contain axios deps when httpClient is Axios and dataFetching is TanstackQuery", async () => {
    await generate({
      ...baseOptions,
      dataFetching: DataFetchingOption.TanstackQuery,
      httpClient: HttpClientOption.Axios,
    });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
    expect(Object.keys(allDeps ?? {})).toContain("axios");
    expect(Object.keys(allDeps ?? {})).toContain("@tanstack/react-query");
  });
  it("Should contain swr deps when dataFetching is SWR", async () => {
    await generate({ ...baseOptions, dataFetching: DataFetchingOption.SWR });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    expect(Object.keys(pkg.dependencies ?? {})).toContain("swr");
  });
  it("Should contain antd deps when uiLibrary is Antd", async () => {
    await generate({ ...baseOptions, uiLibrary: UILibraryOption.AntD });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
    expect(Object.keys(allDeps ?? {})).toContain("antd");
  });
  it("Should contain @mui/material deps when uiLibrary is MUI", async () => {
    await generate({ ...baseOptions, uiLibrary: UILibraryOption.MaterialUI });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
    expect(Object.keys(allDeps ?? {})).toContain("@mui/material");
  });
  it("Should contain TailwindCSS deps when uiLibrary is Shadcn", async () => {
    await generate({ ...baseOptions, uiLibrary: UILibraryOption.Shadcn });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
    expect(Object.keys(allDeps ?? {})).toContain("tailwindcss");
  });
  it("Should apply nextjs template and contain tailwindcss deps when buildTool is NextJS and cssOption is TailwindCSS", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      cssOption: CSSOption.TailwindCSS,
    });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
    expect(Object.keys(allDeps ?? {})).toContain("next");
    expect(Object.keys(allDeps ?? {})).toContain("tailwindcss");
  }, 30000);
  it("Should apply nextjs template and contain antd deps when BuildToolOption is NextJS and uiLibrary is AntD", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      uiLibrary: UILibraryOption.AntD,
    });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
    expect(Object.keys(allDeps ?? {})).toContain("next");
    expect(Object.keys(allDeps ?? {})).toContain("antd");
  }, 30000);
  it("Should apply nextjs template and contain @tanstack/react-query deps when BuildToolOption is NextJS and dataFetching is TanstackQuery", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      dataFetching: DataFetchingOption.TanstackQuery,
      httpClient: HttpClientOption.Fetch,
    });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    expect(Object.keys(pkg.dependencies ?? {})).toContain(
      "@tanstack/react-query",
    );
  }, 30000);
  it("Should contain tailwindcss comment in next.config.js when cssOption is TailwindCSS and buildTool is NextJS", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      cssOption: CSSOption.TailwindCSS,
    });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "next.config.js"),
      "utf-8",
    );
    expect(content).toContain("Tailwind CSS v4 configured via postcss.config.mjs and app/globals.css");
  }, 30000);
  it("Should contain antd comment in next.config.js when uiLibrary is AntD and buildTool is NextJS", async () => {
    await generate({...baseOptions, buildTool: BuildToolOption.NextJS, uiLibrary: UILibraryOption.AntD });
    const content = await fs.readFile(path.join(tempDir, "test-project", "next.config.js"), "utf-8");
    expect(content).toContain("Ant Design configured via app/layout.tsx");
  }, 30000)
});

describe("Module Merge: CSS options", () => {
  let tempDir: string;
  beforeEach(async () => {
    tempDir = path.join(os.tmpdir(), `seele-test-${Date.now()}`);
    await fs.ensureDir(tempDir);
    process.chdir(tempDir);
  });
  afterEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it("Should generate src/index.css with @import tailwindcss when cssOption is TailwindCSS and buildTool is Vite", async () => {
    await generate({ ...baseOptions, cssOption: CSSOption.TailwindCSS });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "src", "index.css"),
      "utf-8",
    );
    expect(content).toContain('@import "tailwindcss"');
  });
  it("Should generate vite.config.ts with @tailwindcss/vite plugin when cssOption is TailwindCSS and buildTool is Vite", async () => {
    await generate({ ...baseOptions, cssOption: CSSOption.TailwindCSS });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "vite.config.ts"),
      "utf-8",
    );
    expect(content).toContain("@tailwindcss/vite");
  });
  it("Should contain tailwindcss and @tailwindcss/vite in devDependencies when cssOption is TailwindCSS and buildTool is Vite", async () => {
    await generate({ ...baseOptions, cssOption: CSSOption.TailwindCSS });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    expect(Object.keys(pkg.devDependencies ?? {})).toContain("tailwindcss");
    expect(Object.keys(pkg.devDependencies ?? {})).toContain("@tailwindcss/vite");
  });
  it("Should generate app/globals.css with @import tailwindcss when cssOption is TailwindCSS and buildTool is NextJS", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      cssOption: CSSOption.TailwindCSS,
    });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "app", "globals.css"),
      "utf-8",
    );
    expect(content).toContain('@import "tailwindcss"');
  }, 30000);
  it("Should generate postcss.config.mjs with @tailwindcss/postcss when cssOption is TailwindCSS and buildTool is NextJS", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      cssOption: CSSOption.TailwindCSS,
    });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "postcss.config.mjs"),
      "utf-8",
    );
    expect(content).toContain("@tailwindcss/postcss");
  }, 30000);
  it("Should contain tailwindcss and @tailwindcss/postcss in devDependencies when cssOption is TailwindCSS and buildTool is NextJS", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      cssOption: CSSOption.TailwindCSS,
    });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    expect(Object.keys(pkg.devDependencies ?? {})).toContain("tailwindcss");
    expect(Object.keys(pkg.devDependencies ?? {})).toContain("@tailwindcss/postcss");
  }, 30000);

  it("Should contain sass in devDependencies when cssOption is Sass and buildTool is Vite", async () => {
    await generate({ ...baseOptions, cssOption: CSSOption.Sass });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    expect(Object.keys(pkg.devDependencies ?? {})).toContain("sass");
  });
  it("Should contain sass in devDependencies when cssOption is Sass and buildTool is NextJS", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      cssOption: CSSOption.Sass,
    });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    expect(Object.keys(pkg.devDependencies ?? {})).toContain("sass");
  }, 30000);

  it("Should contain less in devDependencies when cssOption is Less and buildTool is Vite", async () => {
    await generate({ ...baseOptions, cssOption: CSSOption.Less });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    expect(Object.keys(pkg.devDependencies ?? {})).toContain("less");
  });
  it("Should contain less in devDependencies when cssOption is Less and buildTool is NextJS", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      cssOption: CSSOption.Less,
    });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    expect(Object.keys(pkg.devDependencies ?? {})).toContain("less");
  }, 30000);

  it("Should not contain sass/less/tailwindcss in devDependencies when cssOption is None", async () => {
    await generate({ ...baseOptions, cssOption: CSSOption.None });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    const devDeps = Object.keys(pkg.devDependencies ?? {});
    expect(devDeps).not.toContain("sass");
    expect(devDeps).not.toContain("less");
    expect(devDeps).not.toContain("tailwindcss");
  });

  it("Should contain both tailwindcss CSS deps and shadcn UI deps when cssOption is TailwindCSS and uiLibrary is Shadcn", async () => {
    await generate({
      ...baseOptions,
      cssOption: CSSOption.TailwindCSS,
      uiLibrary: UILibraryOption.Shadcn,
    });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
    expect(Object.keys(allDeps)).toContain("tailwindcss");
    expect(Object.keys(allDeps)).toContain("@tailwindcss/vite");
  });
});
