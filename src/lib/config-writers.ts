import fs from "fs-extra";
import path from "node:path";
import { CSSOption, UILibraryOption } from "../types";

export async function generateViteConfig(
  targetDir: string,
  options: { withInspector: boolean; cssOption?: CSSOption },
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
  const tailwindImport =
    options.cssOption === CSSOption.TailwindCSS
      ? "import tailwindcss from '@tailwindcss/vite'"
      : "";
  const tailwindPlugin =
    options.cssOption === CSSOption.TailwindCSS ? "\n    tailwindcss()," : "";
  const extraImports = [inspectorImport, tailwindImport].filter(Boolean).join('\n');
  const configContent = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
${extraImports ? extraImports + '\n' : ''}
// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),${inspectorPlugin}${tailwindPlugin}
  ],
})
`;
  await fs.writeFile(configPath, configContent, "utf-8");
}

export async function generateNextConfig(
  targetDir: string,
  options: { uiLibrary: UILibraryOption | string; cssOption?: CSSOption },
): Promise<void> {
  const configPath = path.join(targetDir, "next.config.js");
  const uiComment =
    options.cssOption === CSSOption.TailwindCSS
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
