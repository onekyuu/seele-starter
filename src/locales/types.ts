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
  overwrite: {
    message: string;
    overwrite: string;
    merge: string;
    cancel: string;
  };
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

