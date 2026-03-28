export enum BuildToolOption {
  Vite = "vite",
  NextJS = "nextjs",
}

export enum PackageManagerOption {
  NPM = "npm",
  Yarn = "yarn",
  PNPM = "pnpm",
}

export enum DataFetchingOption {
  TanstackQuery = "tanstack-query",
  SWR = "swr",
  None = "none",
}

export enum HttpClientOption {
  Fetch = "fetch",
  Axios = "axios",
  None = "none",
}

export enum CSSOption {
  TailwindCSS = "tailwindcss",
  Sass = "sass",
  Less = "less",
  None = "none",
}

export enum UILibraryOption {
  AntD = "antd",
  MaterialUI = "mui",
  Shadcn = "shadcn",
  None = "none",
}

export enum AddonOption {
  None = "none"
}

export enum OverwriteOption {
  Overwrite = "overwrite",
  Merge = "merge",
  Cancel = "cancel",
}
