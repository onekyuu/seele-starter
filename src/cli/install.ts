import { spawn } from "node:child_process";

export function getUpdateLatestCommand(packageManager: string): { cmd: string; args: string[] } {
  switch (packageManager) {
    case "yarn":
      return { cmd: "yarn", args: ["up", "--latest"] };
    case "pnpm":
      return { cmd: "pnpm", args: ["update", "--latest"] };
    default:
      return { cmd: "npm", args: ["update", "--latest"] };
  }
}

export function runInstall(packageManager: string, cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(packageManager, ["install"], {
      cwd,
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${packageManager} install exited with code ${code}`));
    });
    proc.on("error", reject);
  });
}

export function runUpdateLatest(packageManager: string, cwd: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const { cmd, args } = getUpdateLatestCommand(packageManager);
    const proc = spawn(cmd, args, {
      cwd,
      stdio: "pipe",
      shell: process.platform === "win32",
    });
    let stderr = "";
    proc.stderr?.on("data", (data) => {
      stderr += data.toString();
    });
    proc.on("close", (code) => {
      if (code === 0) resolve();
      else if (stderr.includes("EBADENGINE")) {
        resolve();
      } else {
        reject(new Error(`${cmd} ${args.join(" ")} exited with code ${code}`));
      }
    });
    proc.on("error", reject);
  });
}
