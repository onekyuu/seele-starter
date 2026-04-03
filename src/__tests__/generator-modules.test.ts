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

describe("Module Merge: deps in package.json", () => {
  let tempDir: string;
  beforeEach(async () => {
    tempDir = path.join(os.tmpdir(), `seele-test-${randomUUID()}`);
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
  it("Should contain tailwindcss comment in next.config.mjs when cssOption is TailwindCSS and buildTool is NextJS", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      cssOption: CSSOption.TailwindCSS,
    });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "next.config.ts"),
      "utf-8",
    );
    expect(content).toContain(
      "Tailwind CSS v4 configured via src/app/globals.css with @import",
    );
  }, 30000);
  it("Should contain antd comment in next.config.mjs when uiLibrary is AntD and buildTool is NextJS", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      uiLibrary: UILibraryOption.AntD,
    });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "next.config.ts"),
      "utf-8",
    );
    expect(content).toContain("Ant Design configured via app/layout.tsx");
  }, 30000);
});

describe("Module Merge: CSS options", () => {
  let tempDir: string;
  beforeEach(async () => {
    tempDir = path.join(os.tmpdir(), `seele-test-${randomUUID()}`);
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
    expect(Object.keys(pkg.devDependencies ?? {})).toContain(
      "@tailwindcss/vite",
    );
  });
  it("Should generate src/app/globals.css with @import tailwindcss when cssOption is TailwindCSS and buildTool is NextJS", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      cssOption: CSSOption.TailwindCSS,
    });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "src", "app", "globals.css"),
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
    expect(Object.keys(pkg.devDependencies ?? {})).toContain(
      "@tailwindcss/postcss",
    );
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

describe("Module Merge: file cleanup", () => {
  let tempDir: string;
  beforeEach(async () => {
    tempDir = path.join(os.tmpdir(), `seele-test-${Date.now()}`);
    await fs.ensureDir(tempDir);
    process.chdir(tempDir);
  });
  afterEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it("Should NOT generate postcss.config.mjs when buildTool is Vite and cssOption is TailwindCSS", async () => {
    await generate({ ...baseOptions, cssOption: CSSOption.TailwindCSS });
    expect(
      await fs.pathExists(
        path.join(tempDir, "test-project", "postcss.config.mjs"),
      ),
    ).toBe(false);
  });
  it("Should generate postcss.config.mjs when buildTool is NextJS and cssOption is TailwindCSS", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      cssOption: CSSOption.TailwindCSS,
    });
    expect(
      await fs.pathExists(
        path.join(tempDir, "test-project", "postcss.config.mjs"),
      ),
    ).toBe(true);
  }, 30000);
  it("Should NOT contain @tailwindcss/vite in package.json when buildTool is NextJS and cssOption is TailwindCSS", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      cssOption: CSSOption.TailwindCSS,
    });
    const pkg = await fs.readJSON(
      path.join(tempDir, "test-project", "package.json"),
    );
    const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
    expect(Object.keys(allDeps)).not.toContain("@tailwindcss/vite");
    expect(Object.keys(allDeps)).toContain("@tailwindcss/postcss");
  }, 30000);
  it("Should NOT contain src/app directory when buildTool is Vite", async () => {
    await generate(baseOptions);
    expect(
      await fs.pathExists(path.join(tempDir, "test-project", "src", "app")),
    ).toBe(false);
  });
  it("Should NOT contain src/app directory when buildTool is Vite and uiLibrary is not AntD", async () => {
    await generate({ ...baseOptions, uiLibrary: UILibraryOption.None });
    expect(
      await fs.pathExists(path.join(tempDir, "test-project", "src", "app")),
    ).toBe(false);
  });
  it("Should NOT contain src/app directory when buildTool is Vite and uiLibrary is AntD", async () => {
    await generate({ ...baseOptions, uiLibrary: UILibraryOption.AntD });
    expect(
      await fs.pathExists(path.join(tempDir, "test-project", "src", "app")),
    ).toBe(false);
  });
  it("Should NOT contain src/main.tsx and src/App.tsx when buildTool is NextJS", async () => {
    await generate({ ...baseOptions, buildTool: BuildToolOption.NextJS });
    expect(
      await fs.pathExists(
        path.join(tempDir, "test-project", "src", "main.tsx"),
      ),
    ).toBe(false);
    expect(
      await fs.pathExists(path.join(tempDir, "test-project", "src", "App.tsx")),
    ).toBe(false);
    expect(
      await fs.pathExists(
        path.join(tempDir, "test-project", "src", "index.css"),
      ),
    ).toBe(false);
  }, 30000);
  it("Should NOT contain src/app directory when buildTool is Vite and uiLibrary is Shadcn", async () => {
    await generate({
      ...baseOptions,
      uiLibrary: UILibraryOption.Shadcn,
    });
    expect(
      await fs.pathExists(path.join(tempDir, "test-project", "src", "app")),
    ).toBe(false);
  });
  it("Should NOT contain src/App.tsx src/main.tsx and src/index.css when buildTool is NextJS and uiLibrary is Shadcn", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      uiLibrary: UILibraryOption.Shadcn,
    });
    expect(
      await fs.pathExists(path.join(tempDir, "test-project", "src", "App.tsx")),
    ).toBe(false);
    expect(
      await fs.pathExists(
        path.join(tempDir, "test-project", "src", "main.tsx"),
      ),
    ).toBe(false);
    expect(
      await fs.pathExists(
        path.join(tempDir, "test-project", "src", "index.css"),
      ),
    ).toBe(false);
  }, 30000);
});

describe("Provider Composition: src/providers.tsx", () => {
  let tempDir: string;
  beforeEach(async () => {
    tempDir = path.join(os.tmpdir(), `seele-test-${randomUUID()}`);
    await fs.ensureDir(tempDir);
    process.chdir(tempDir);
  });
  afterEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it("Should generate a passthrough providers.tsx when no providers are selected", async () => {
    await generate(baseOptions);
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "src", "providers.tsx"),
      "utf-8",
    );
    expect(content).toContain("<>{children}</>");
    expect(content).not.toContain("'use client'");
  });

  it("Should generate providers.jsx (not .tsx) when useTS is false", async () => {
    await generate({ ...baseOptions, useTS: false });
    expect(
      await fs.pathExists(
        path.join(tempDir, "test-project", "src", "providers.jsx"),
      ),
    ).toBe(true);
    expect(
      await fs.pathExists(
        path.join(tempDir, "test-project", "src", "providers.tsx"),
      ),
    ).toBe(false);
  });

  it("Should include QueryClientProvider without 'use client' for Vite + TanStack", async () => {
    await generate({
      ...baseOptions,
      dataFetching: DataFetchingOption.TanstackQuery,
    });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "src", "providers.tsx"),
      "utf-8",
    );
    expect(content).toContain("QueryClientProvider");
    expect(content).toContain("ReactQueryDevtools");
    // Vite uses a module-level singleton — no useState needed
    expect(content).not.toContain("'use client'");
    expect(content).not.toContain("useState");
    expect(content).toContain("queryClient");
  });

  it("Should include 'use client' and useState-based QueryClient for Next.js + TanStack", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      dataFetching: DataFetchingOption.TanstackQuery,
    });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "src", "providers.tsx"),
      "utf-8",
    );
    expect(content).toContain("'use client'");
    expect(content).toContain("useState");
    expect(content).toContain("QueryClientProvider");
    expect(content).toContain("ReactQueryDevtools");
  }, 30000);

  it("Should include SWRConfig for Vite + SWR", async () => {
    await generate({ ...baseOptions, dataFetching: DataFetchingOption.SWR });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "src", "providers.tsx"),
      "utf-8",
    );
    expect(content).toContain("SWRConfig");
    expect(content).not.toContain("'use client'");
  });

  it("Should include 'use client' and SWRConfig for Next.js + SWR", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      dataFetching: DataFetchingOption.SWR,
    });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "src", "providers.tsx"),
      "utf-8",
    );
    expect(content).toContain("'use client'");
    expect(content).toContain("SWRConfig");
  }, 30000);

  it("Should include ConfigProvider (without 'use client') for Vite + AntD", async () => {
    await generate({ ...baseOptions, uiLibrary: UILibraryOption.AntD });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "src", "providers.tsx"),
      "utf-8",
    );
    expect(content).toContain("ConfigProvider");
    expect(content).not.toContain("'use client'");
  });

  it("Should include ThemeProvider and CssBaseline for Vite + MUI", async () => {
    await generate({ ...baseOptions, uiLibrary: UILibraryOption.MaterialUI });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "src", "providers.tsx"),
      "utf-8",
    );
    expect(content).toContain("ThemeProvider");
    expect(content).toContain("CssBaseline");
    expect(content).not.toContain("'use client'");
  });

  it("Should nest QueryClientProvider outside ConfigProvider for Vite + TanStack + AntD", async () => {
    await generate({
      ...baseOptions,
      dataFetching: DataFetchingOption.TanstackQuery,
      uiLibrary: UILibraryOption.AntD,
    });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "src", "providers.tsx"),
      "utf-8",
    );
    expect(content).toContain("QueryClientProvider");
    expect(content).toContain("ConfigProvider");
    // QueryClientProvider (outermost) must appear before ConfigProvider
    expect(content.indexOf("QueryClientProvider")).toBeLessThan(
      content.indexOf("ConfigProvider"),
    );
  });

  it("Should generate layout.tsx with Providers import for Next.js", async () => {
    await generate({ ...baseOptions, buildTool: BuildToolOption.NextJS });
    const content = await fs.readFile(
      path.join(tempDir, "test-project", "src", "app", "layout.tsx"),
      "utf-8",
    );
    expect(content).toContain("Providers");
    expect(content).toContain("@/providers");
  }, 30000);

  it("Should include AntdRegistry in layout.tsx but ConfigProvider in providers.tsx for Next.js + AntD", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      uiLibrary: UILibraryOption.AntD,
    });
    const layout = await fs.readFile(
      path.join(tempDir, "test-project", "src", "app", "layout.tsx"),
      "utf-8",
    );
    expect(layout).toContain("AntdRegistry");
    expect(layout).toContain("@ant-design/nextjs-registry");

    const providers = await fs.readFile(
      path.join(tempDir, "test-project", "src", "providers.tsx"),
      "utf-8",
    );
    expect(providers).toContain("ConfigProvider");
    expect(providers).toContain("'use client'");
  }, 30000);

  it("Should fix components.json CSS path to src/app/globals.css for Next.js + Shadcn", async () => {
    await generate({
      ...baseOptions,
      buildTool: BuildToolOption.NextJS,
      cssOption: CSSOption.TailwindCSS,
      uiLibrary: UILibraryOption.Shadcn,
    });
    const componentsJson = await fs.readJSON(
      path.join(tempDir, "test-project", "components.json"),
    );
    expect(componentsJson.tailwind.css).toBe("src/app/globals.css");
  }, 30000);
});
