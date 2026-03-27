import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import path from "node:path";
import os from "node:os";
import fs from "fs-extra";

vi.mock("node:os", async (importOriginal) => {
  const actual = await importOriginal<typeof os>();
  return { ...actual, homedir: vi.fn() };
});

import {
  getCacheKey,
  getCachePath,
  isCached,
  wtiteCacheMeta,
  removeCache,
  clearAllCache,
  listCacheEntries,
} from "../../remote/cache";
import type { TemplateSource } from "../../config/validator";

const gitSource: TemplateSource = {
  type: "git",
  url: "https://github.com/org/ui-template.git",
  tag: "v1.0.0",
};

describe("getCacheKey()", () => {
  it("same url + tag produces same key", () => {
    expect(getCacheKey(gitSource)).toBe(getCacheKey(gitSource));
  });

  it("same url with different tag produces different key", () => {
    const v2: TemplateSource = { ...gitSource, tag: "v2.0.0" };
    expect(getCacheKey(gitSource)).not.toBe(getCacheKey(v2));
  });

  it("different url with same tag produces different key", () => {
    const other: TemplateSource = { ...gitSource, url: "https://github.com/other/repo.git" };
    expect(getCacheKey(gitSource)).not.toBe(getCacheKey(other));
  });

  it("tag takes precedence over branch when both are present", () => {
    const withBoth: TemplateSource = { ...gitSource, branch: "main" };
    expect(getCacheKey(gitSource)).toBe(getCacheKey(withBoth));
  });

  it("no tag or branch defaults to 'main' as ref", () => {
    const noRef: TemplateSource = { type: "git", url: gitSource.url };
    const withMain: TemplateSource = { type: "git", url: gitSource.url, branch: "main" };
    expect(getCacheKey(noRef)).toBe(getCacheKey(withMain));
  });

  it("returns 16 character hex string", () => {
    expect(getCacheKey(gitSource)).toHaveLength(16);
  });
});

describe("getCachePath()", () => {
  let fakeHome: string;

  beforeEach(async () => {
    fakeHome = path.join(os.tmpdir(), `seele-home-${Date.now()}`);
    await fs.ensureDir(fakeHome);
    vi.mocked(os.homedir).mockReturnValue(fakeHome);
  });

  afterEach(async () => {
    await fs.rm(fakeHome, { recursive: true, force: true });
  });

  it("path contains cache directory and key", () => {
    const cachePath = getCachePath(gitSource);
    expect(cachePath).toContain(".seele-starter");
    expect(cachePath).toContain("cache");
    expect(cachePath).toContain(getCacheKey(gitSource));
  });

  it("subdirectory is appended to the end of path", () => {
    const source: TemplateSource = { ...gitSource, subdirectory: "packages/ui" };
    const cachePath = getCachePath(source);
    expect(cachePath).toContain(path.join("packages", "ui"));
  });

  it("no subdirectory returns path ending with cache/[key]", () => {
    const cachePath = getCachePath(gitSource);
    expect(cachePath.endsWith(getCacheKey(gitSource))).toBe(true);
  });
});

describe("isCached()", () => {
  let fakeHome: string;

  beforeEach(async () => {
    fakeHome = path.join(os.tmpdir(), `seele-home-${Date.now()}`);
    await fs.ensureDir(fakeHome);
    vi.mocked(os.homedir).mockReturnValue(fakeHome);
  });

  afterEach(async () => {
    await fs.rm(fakeHome, { recursive: true, force: true });
  });

  it("returns false when cache directory does not exist", async () => {
    expect(await isCached(gitSource)).toBe(false);
  });

  it("returns false when cache directory is empty", async () => {
    const cachePath = getCachePath(gitSource);
    await fs.ensureDir(cachePath);
    expect(await isCached(gitSource)).toBe(false);
  });

  it("returns true when cache directory has content", async () => {
    const cachePath = getCachePath(gitSource);
    await fs.ensureDir(cachePath);
    await fs.writeFile(path.join(cachePath, "package.json"), "{}", "utf-8");
    expect(await isCached(gitSource)).toBe(true);
  });
});

describe("wtiteCacheMeta() & listCacheEntries()", () => {
  let fakeHome: string;

  beforeEach(async () => {
    fakeHome = path.join(os.tmpdir(), `seele-home-${Date.now()}`);
    await fs.ensureDir(fakeHome);
    vi.mocked(os.homedir).mockReturnValue(fakeHome);
  });

  afterEach(async () => {
    await fs.rm(fakeHome, { recursive: true, force: true });
  });

  it("written meta can be read via listCacheEntries", async () => {
    const key = getCacheKey(gitSource);
    const cacheDir = path.join(fakeHome, ".seele-starter", "cache", key);
    await fs.ensureDir(cacheDir);

    await wtiteCacheMeta(gitSource, "Company UI");

    const entries = await listCacheEntries();
    expect(entries).toHaveLength(1);
    expect(entries[0].key).toBe(key);

    const meta = await fs.readJSON(entries[0].metaPath);
    expect(meta.label).toBe("Company UI");
    expect(meta.source.url).toBe(gitSource.url);
    expect(meta.cachedAt).toBeDefined();
  });
});

describe("removeCache() & clearAllCache()", () => {
  let fakeHome: string;

  beforeEach(async () => {
    fakeHome = path.join(os.tmpdir(), `seele-home-${Date.now()}`);
    await fs.ensureDir(fakeHome);
    vi.mocked(os.homedir).mockReturnValue(fakeHome);
  });

  afterEach(async () => {
    await fs.rm(fakeHome, { recursive: true, force: true });
  });

  it("removeCache deletes cache directory for specified key", async () => {
    const key = getCacheKey(gitSource);
    const cacheDir = path.join(fakeHome, ".seele-starter", "cache", key);
    await fs.ensureDir(cacheDir);

    await removeCache(key);
    expect(await fs.pathExists(cacheDir)).toBe(false);
  });

  it("clearAllCache deletes entire cache directory", async () => {
    const cacheRoot = path.join(fakeHome, ".seele-starter", "cache");
    await fs.ensureDir(path.join(cacheRoot, "key1"));
    await fs.ensureDir(path.join(cacheRoot, "key2"));

    await clearAllCache();
    expect(await fs.pathExists(cacheRoot)).toBe(false);
  });

  it("removeCache does not throw for non-existent key", async () => {
    await expect(removeCache("nonexistent-key")).resolves.toBeUndefined();
  });
});
