import * as p from "@clack/prompts";
import fs from "fs-extra";

type Spinner = ReturnType<typeof p.spinner>;

export interface CleanupState {
  tempDir: string | null;
  targetDir: string | null;
}

let cleanupInProgress = false;

export function handleSignal(s: Spinner, cleanupState: CleanupState): () => void {
  return async () => {
    if (cleanupInProgress) return;
    cleanupInProgress = true;

    s.stop("Generation cancelled.");

    try {
      if (cleanupState.tempDir) {
        await fs.rm(cleanupState.tempDir, { recursive: true, force: true });
      }
    } catch {}
    try {
      if (cleanupState.targetDir) {
        await fs.rm(cleanupState.targetDir, { recursive: true, force: true });
      }
    } catch {}

    process.exit(1);
  };
}

export function setupSignalHandlers(s: Spinner, cleanupState: CleanupState): () => void {
  const handler = handleSignal(s, cleanupState);
  process.on("SIGINT", handler);
  process.on("SIGTERM", handler);
  return handler;
}

export function removeSignalHandlers(handler: () => void): void {
  process.off("SIGINT", handler);
  process.off("SIGTERM", handler);
}
