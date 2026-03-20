export interface LocaleConfig {
  projectName: {
    message: string;
  };
  buildTool: {
    message: string;
    vite: {
      hint: string;
    };
    nextjs: {
      hint: string;
    };
  };
  packageManager: {
    message: string;
  };
  useTS: {
    message: string;
  };
  withInspector: {
    message: string;
    active: string;
    inactive: string;
  };
  dataFetching: DataFetching;
  httpClient: HttpClient;
  uiLibrary: UILibrary;
  installDeps: {
    message: string;
    installing: string;
    installed: string;
    failed: string;
  };
  messages: {
    welcome: string;
    cancel: string;
    success: string;
    nextSteps?: string;
    generating?: string;
    finished?: string;
  };
  error: {
    noName?: string;
    projectNameSpaces?: string;
  };
}

interface DataFetching {
  message: string;
  tanstackQuery: SelectOption;
  swr: SelectOption;
  none: SelectOption;
}

interface HttpClient {
  message: string;
  fetch: SelectOption;
  axios: SelectOption;
}

interface UILibrary {
  message: string;
  tailwindcss: SelectOption;
  antd: SelectOption;
  materialUI: SelectOption;
  shadcn: SelectOption;
  none: SelectOption;
}

interface SelectOption {
  label: string;
  hint?: string;
}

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
}

export enum UILibraryOption {
  TailwindCSS = "tailwindcss",
  AntD = "antd",
  MaterialUI = "material-ui",
  Shadcn = "shadcn",
  None = "none",
}
