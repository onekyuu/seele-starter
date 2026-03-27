import { spawn } from "node:child_process";

export function runGit(args: string[], cwd?: string): Promise<void> {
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

export async function runGitClone(url: string, targetDir: string, branch: string = "main"): Promise<void> {
  const args = ["clone", "--depth", "1"];
  return await runGit([...args, "--branch", branch, url, targetDir]);
}
