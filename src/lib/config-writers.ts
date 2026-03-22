import fs from "fs-extra";
import path from "node:path";
import { UILibraryOption } from "../types";

export async function generateViteConfig(
  targetDir: string,
  options: { withInspector: boolean },
): Promise<void> {
  const configPath = path.join(targetDir, "vite.config.ts");
  const inspectorImport = options.withInspector
    ? "import { inspector } from '@react-dev-inspector/vite-plugin'"
    : "";
  const inspectorPlugin = options.withInspector
    ? `
    inspector({
      // 开发环境下按住 Ctrl/Cmd + Shift 并点击元素即可跳转到对应代码
    }),`
    : "";
  const configContent = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
${inspectorImport}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),${inspectorPlugin}
  ],
})
`;
  await fs.writeFile(configPath, configContent, "utf-8");
}

export async function generateNextConfig(
  targetDir: string,
  options: { uiLibrary: UILibraryOption | string },
): Promise<void> {
  const configPath = path.join(targetDir, "next.config.js");
  const uiComment =
    options.uiLibrary === UILibraryOption.TailwindCSS
      ? "// Tailwind CSS v4 configured via postcss.config.mjs and app/globals.css"
      : options.uiLibrary === UILibraryOption.AntD
        ? "// Ant Design configured via app/layout.tsx"
        : "";
  const configContent = `/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  ${uiComment}
}

module.exports = nextConfig
`;
  await fs.writeFile(configPath, configContent, "utf-8");
}
