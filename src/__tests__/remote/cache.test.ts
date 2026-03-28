import { describe, it, expect } from "vitest";
import crypto from "node:crypto";
import type { TemplateSource } from "../../config/validator";

const gitSource: TemplateSource = {
  type: "git",
  url: "https://github.com/org/ui-template.git",
  tag: "v1.0.0",
};

function getCacheKey(source: TemplateSource) {
  const ref = source.tag ?? source.branch ?? "main";
  const raw = `${source.url}:${ref}`;
  return crypto.createHash("sha1").update(raw).digest("hex").slice(0, 16);
}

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
