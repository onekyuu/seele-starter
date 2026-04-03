import path from "node:path";
import os from "node:os";
import crypto from "node:crypto";
import fs from "fs-extra";
import { TemplateSource } from "../config/validator";

const CACHE_ROOT = path.join(os.homedir(), ".seele-starter", "cache");

export function getCacheKey(source: TemplateSource) {
  const ref = source.tag ?? source.branch ?? "main";
  const raw = `${source.url}:${ref}`;
  return crypto.createHash("sha1").update(raw).digest("hex").slice(0, 16);
}

export function getCachePath(source: TemplateSource): string {
  const key = getCacheKey(source);
  const baseDir = path.join(CACHE_ROOT, key);
  return source.subdirectory
    ? path.join(baseDir, source.subdirectory)
    : baseDir;
}

export async function isCached(source: TemplateSource): Promise<boolean> {
  const cachePath = getCachePath(source);
  if (!(await fs.pathExists(cachePath))) return false;

  const entries = await fs.readdir(cachePath);
  return entries.length > 0;
}

export async function ensureCacheRoot(): Promise<void> {
  await fs.ensureDir(CACHE_ROOT);
}

export async function listCacheEntries(): Promise<
  Array<{ key: string; path: string; metaPath: string }>
> {
  if (!(await fs.pathExists(CACHE_ROOT))) return [];

  const entries = await fs.readdir(CACHE_ROOT);
  return entries.map((key) => ({
    key,
    path: path.join(CACHE_ROOT, key),
    metaPath: path.join(CACHE_ROOT, key, ".seele-cache.json"),
  }));
}

export async function wtiteCacheMeta(
  source: TemplateSource,
  label: string,
): Promise<void> {
  const key = getCacheKey(source);
  const metaPath = path.join(CACHE_ROOT, key, ".seele-cache.json");
  await fs.writeJSON(
    metaPath,
    {
      source,
      label,
      cachedAt: new Date().toISOString(),
    },
    { spaces: 2 },
  );
}

export async function removeCache(key: string): Promise<void> {
  const cachePath = path.join(CACHE_ROOT, key);
  await fs.remove(cachePath);
}

export async function clearAllCache(): Promise<void> {
  await fs.remove(CACHE_ROOT);
}
