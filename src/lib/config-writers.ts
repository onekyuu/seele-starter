import fs from "fs-extra";
import path from "node:path";
import { CSSOption, UILibraryOption } from "../types";

export async function generateViteConfig(
  targetDir: string,
  options: { withInspector: boolean; cssOption?: CSSOption },
): Promise<void> {
  const isJS = await fs.pathExists(path.join(targetDir, "vite.config.js"));
  const configFileName = isJS ? "vite.config.js" : "vite.config.ts";
  const configPath = path.join(targetDir, configFileName);
  
  const inspectorImport = options.withInspector
    ? "import * as inspectorPkg from '@react-dev-inspector/vite-plugin';\nconst inspector = inspectorPkg.inspectorServer"
    : "";
  const inspectorPlugin = options.withInspector ? "\n    inspector()," : "";
  
  const tailwindImport =
    options.cssOption === CSSOption.TailwindCSS
      ? "import tailwindcss from '@tailwindcss/vite'"
      : "";
  const tailwindPlugin =
    options.cssOption === CSSOption.TailwindCSS ? "\n    tailwindcss()," : "";
    
  const extraImports = [inspectorImport, tailwindImport].filter(Boolean).join('\n');
  
  const configContent = `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
${extraImports ? extraImports + '\n' : ''}
// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),${inspectorPlugin}${tailwindPlugin}
  ],
  resolve: {
    tsconfigPaths: true,
  },
})
`;
  await fs.writeFile(configPath, configContent, "utf-8");
}

export async function generateNextConfig(
  targetDir: string,
  options: { uiLibrary: UILibraryOption | string; cssOption?: CSSOption },
): Promise<void> {
  let configFileName = "next.config.mjs";
  if (await fs.pathExists(path.join(targetDir, "next.config.ts"))) configFileName = "next.config.ts";
  else if (await fs.pathExists(path.join(targetDir, "next.config.js"))) configFileName = "next.config.js";
  
  const actualConfigPath = path.join(targetDir, configFileName);

  const uiComment =
    options.cssOption === CSSOption.TailwindCSS
      ? "// Tailwind CSS v4 configured via src/app/globals.css with @import \"tailwindcss\""
      : options.uiLibrary === UILibraryOption.AntD
        ? "// Ant Design configured via app/layout.tsx"
        : "";

  let configContent = "";
  if (configFileName === "next.config.ts") {
    configContent = `import { NextConfig } from "next";

const nextConfig = {
  reactStrictMode: true,
  ${uiComment}
};

export default nextConfig;
`;
  } else if (configFileName === "next.config.mjs") {
    configContent = `const nextConfig = {
  reactStrictMode: true,
  ${uiComment}
};

export default nextConfig;
`;
  } else {
    configContent = `const nextConfig = {
  reactStrictMode: true,
  ${uiComment}
};

module.exports = nextConfig;
`;
  }

  await fs.writeFile(actualConfigPath, configContent, "utf-8");
}
