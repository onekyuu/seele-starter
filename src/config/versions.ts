export const VERSIONS = {
  buildTool: {
    vite: "^8.0.1",
    vitePluginReact: "^6.0.1",
    next: "^16.2.1",
    react: "^19.2.4",
    reactDom: "^19.2.4",
  },
  types: {
    typescript: "^5",
    typesNode: "^20.19.0",
    typesReact: "^19.2.14",
    typesReactDom: "^19.2.3",
  },
  eslint: {
    eslint: "^10.1.0",
    eslintJs: "^10.0.1",
    globals: "^16.2.0",
    typescriptEslint: "^8.57.1",
    eslintPluginReactHooks: "^7.0.1",
    eslintPluginReactRefresh: "^0.5.2",
  },
  css: {
    tailwindcss: "^4.2.2",
    tailwindcssVite: "^4.2.0",
    tailwindcssPostcss: "^4.2.0",
    sass: "^1.83.0",
    less: "^4.2.0",
  },
  ui: {
    antd: "^6.3.2",
    dayjs: "^1.11.20",
    muiMaterial: "^7.3.9",
    emotionReact: "^11.14.1",
    emotionStyled: "^11.14.1",
    radixSlot: "^1.2.4",
    classVariance: "^0.7.1",
    clsx: "^2.1.1",
    tailwindMerge: "^3.5.0",
    lucideReact: "^1.0.1",
  },
  dataFetching: {
    swr: "^2.4.1",
    tanstackQuery: "^5.94.5",
    tanstackQueryDevtools: "^5.94.5",
  },
  httpClient: {
    axios: "^1.13.6",
  },
  inspector: {
    vitePlugin: "^2.0.0",
  },
} as const;
