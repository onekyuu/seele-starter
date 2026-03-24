import { spawn } from "node:child_process"
import { TemplateSource } from "../config/validator";
import { ensureCacheRoot, getCacheKey, getCachePath, isCached, wtiteCacheMeta } from "./cache";
import path from "node:path";
import os from "node:os";
import fs from "fs-extra"
import * as p from "@clack/prompts"

function runGit(args: string[], cwd?: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn("git", args, {
      cwd,stdio: ["ignore", "pipe", "pipe"], shell: process.platform === "win32"
    })

    let stderr = "";
    proc.stderr.on("data", (chunk: Buffer) => {
      stderr += chunk.toString()
    })
    proc.on("close", (code) => {
      if (code === 0) {
        resolve()
      } else {
        reject(new Error(`git ${args.join(" ")} failed with code ${code}: ${stderr.trim()}`))
      }
    })

    proc.on("error", (err) => {
      reject(new Error(`Failed to run git ${args.join(" ")}: ${err.message}`))
    })
  })
}

export async function fetchRemoteTemplate(source: TemplateSource, label: string, force=false): Promise<string> {
  await ensureCacheRoot()

  const cached = !force && await isCached(source)
  if (cached) {
    return getCachePath(source)
  }
  const key = getCacheKey(source)
  const cloneDir = path.join(os.homedir(), ".seele-starter", "cache", key)
  const ref = source.tag ?? source.branch ?? "main"

  if (force && await fs.pathExists(cloneDir)) {
    await fs.remove(cloneDir)
  }
  const spinner = p.spinner()
  spinner.start(`Fetching template ${label}...`)

  try {
    await runGit([
      "clone",
      "--depth", "1",
      "--branch", ref,
      source.url,
      cloneDir
    ])

    await wtiteCacheMeta(source, label)
    spinner.stop(`Template ${label} fetched successfully.`)
  } catch (err) {
    await fs.remove(cloneDir).catch(() => {})
    spinner.stop(`Failed to fetch template ${label}.`)
    throw err
  }

  return getCachePath(source)
}

export async function updateRemoteTemplate(source: TemplateSource, label: string): Promise<string> {
  return fetchRemoteTemplate(source, label, true)
}
