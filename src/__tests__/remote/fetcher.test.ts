import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import path from "node:path";
import os from "node:os";
import fs from "fs-extra";
import { EventEmitter } from "node:events";

vi.mock("node:child_process", () => ({
  spawn: vi.fn(),
}));

vi.mock("node:os", async (importOriginal) => {
  const actual = await importOriginal<typeof os>();
  return { ...actual, homedir: vi.fn() };
});

vi.mock("@clack/prompts", () => ({
  spinner: vi.fn(() => ({ start: vi.fn(), stop: vi.fn() })),
  log: { warn: vi.fn() },
}));

import { spawn } from "node:child_process";
import { fetchRemoteTemplate, updateRemoteTemplate } from "../../remote/fetcher";
import { getCachePath, getCacheKey } from "../../remote/cache";
import type { TemplateSource } from "../../config/validator";

const gitSource: TemplateSource = {
  type: "git",
  url: "https://github.com/org/ui-template.git",
  tag: "v1.0.0",
};

function mockSpawnSuccess() {
  const proc = new EventEmitter() as NodeJS.EventEmitter & {
    stdout: EventEmitter;
    stderr: EventEmitter;
  };
  proc.stderr = new EventEmitter();
  proc.stdout = new EventEmitter();
  vi.mocked(spawn).mockReturnValue(proc as ReturnType<typeof spawn>);
  setImmediate(() => proc.emit("close", 0));
  return proc;
}

function mockSpawnFailure(exitCode = 128, stderrMsg = "fatal: repo not found") {
  const proc = new EventEmitter() as NodeJS.EventEmitter & {
    stderr: EventEmitter;
    stdout: EventEmitter;
  };
  proc.stderr = new EventEmitter();
  proc.stdout = new EventEmitter();
  vi.mocked(spawn).mockReturnValue(proc as ReturnType<typeof spawn>);
  setImmediate(() => {
    proc.stderr.emit("data", Buffer.from(stderrMsg));
    proc.emit("close", exitCode);
  });
  return proc;
}

describe("fetchRemoteTemplate()", () => {
  let fakeHome: string;

  beforeEach(async () => {
    fakeHome = path.join(os.tmpdir(), `seele-home-${Date.now()}`);
    await fs.ensureDir(fakeHome);
    vi.mocked(os.homedir).mockReturnValue(fakeHome);
  });

  afterEach(async () => {
    await fs.rm(fakeHome, { recursive: true, force: true });
    vi.restoreAllMocks();
  });

  it("first fetch calls git clone and returns cache path", async () => {
    mockSpawnSuccess();
    const cachePath = getCachePath(gitSource);
    await fs.ensureDir(cachePath);

    const result = await fetchRemoteTemplate(gitSource, "Company UI");
    expect(result).toBe(cachePath);
    expect(spawn).toHaveBeenCalledWith(
      "git",
      expect.arrayContaining(["clone", "--depth", "1", "--branch", "v1.0.0", gitSource.url]),
      expect.any(Object)
    );
  });

  it("cache hit skips clone when force=false", async () => {
    const cachePath = getCachePath(gitSource);
    await fs.ensureDir(cachePath);
    await fs.writeFile(path.join(cachePath, "dummy.txt"), "cached", "utf-8");

    const result = await fetchRemoteTemplate(gitSource, "Company UI");
    expect(result).toBe(cachePath);
    expect(spawn).not.toHaveBeenCalled();
  });

  it("git clone failure cleans up residual directory and throws error", async () => {
    mockSpawnFailure(128, "fatal: repository not found");

    await expect(
      fetchRemoteTemplate(gitSource, "Company UI")
    ).rejects.toThrow("git clone failed");

    const key = getCacheKey(gitSource);
    const cloneDir = path.join(fakeHome, ".seele-starter", "cache", key);
    expect(await fs.pathExists(cloneDir)).toBe(false);
  });

  it("git not installed throws friendly error on spawn error event", async () => {
    const proc = new EventEmitter() as NodeJS.EventEmitter & {
      stderr: EventEmitter;
      stdout: EventEmitter;
    };
    proc.stderr = new EventEmitter();
    proc.stdout = new EventEmitter();
    vi.mocked(spawn).mockReturnValue(proc as ReturnType<typeof spawn>);
    setImmediate(() => proc.emit("error", new Error("spawn git ENOENT")));

    await expect(
      fetchRemoteTemplate(gitSource, "Company UI")
    ).rejects.toThrow("git");
  });

  it("successful clone writes .seele-cache.json meta file", async () => {
    mockSpawnSuccess();
    const cachePath = getCachePath(gitSource);
    await fs.ensureDir(cachePath);

    await fetchRemoteTemplate(gitSource, "Company UI");

    const key = getCacheKey(gitSource);
    const metaPath = path.join(fakeHome, ".seele-starter", "cache", key, ".seele-cache.json");
    expect(await fs.pathExists(metaPath)).toBe(true);
    const meta = await fs.readJSON(metaPath);
    expect(meta.label).toBe("Company UI");
    expect(meta.source.url).toBe(gitSource.url);
  });

  it("git clone passes tag via --branch flag", async () => {
    mockSpawnSuccess();
    const cachePath = getCachePath(gitSource);
    await fs.ensureDir(cachePath);

    await fetchRemoteTemplate(gitSource, "Company UI");

    const callArgs = vi.mocked(spawn).mock.calls[0][1] as string[];
    const branchIndex = callArgs.indexOf("--branch");
    expect(branchIndex).toBeGreaterThan(-1);
    expect(callArgs[branchIndex + 1]).toBe("v1.0.0");
  });

  it("source without tag or branch uses 'main' as default --branch value", async () => {
    const noRefSource: TemplateSource = { type: "git", url: gitSource.url };
    mockSpawnSuccess();
    const cachePath = getCachePath(noRefSource);
    await fs.ensureDir(cachePath);

    await fetchRemoteTemplate(noRefSource, "No Version Template");

    const callArgs = vi.mocked(spawn).mock.calls[0][1] as string[];
    const branchIndex = callArgs.indexOf("--branch");
    expect(callArgs[branchIndex + 1]).toBe("main");
  });
});

describe("updateRemoteTemplate()", () => {
  let fakeHome: string;

  beforeEach(async () => {
    fakeHome = path.join(os.tmpdir(), `seele-home-${Date.now()}`);
    await fs.ensureDir(fakeHome);
    vi.mocked(os.homedir).mockReturnValue(fakeHome);
  });

  afterEach(async () => {
    await fs.rm(fakeHome, { recursive: true, force: true });
    vi.restoreAllMocks();
  });

  it("force refetch calls git clone even when cache exists", async () => {
    const cachePath = getCachePath(gitSource);
    await fs.ensureDir(cachePath);
    await fs.writeFile(path.join(cachePath, "old-file.txt"), "old content", "utf-8");

    mockSpawnSuccess();
    await fs.ensureDir(cachePath);

    await updateRemoteTemplate(gitSource, "Company UI");

    expect(spawn).toHaveBeenCalled();
  });
});
