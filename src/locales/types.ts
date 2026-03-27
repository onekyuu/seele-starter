export interface LocaleConfig {
  config: {
    templatePathNotExist: (value: string, type: string) => string;
    fetchTemplateFailed: (label: string, type: string, error: string) => string;
    parseError: (configPath: string) => string;
    invalidFormat: (configPath: string, issues: string) => string;
  };
  tempTemplate: {
    selectSource: (context: string) => string;
    remote: string;
    local: string;
    localPath: {
      message: string;
      placeholder: string;
      emptyError: string;
    };
    remoteUrl: {
      message: string;
      placeholder: string;
      emptyError: string;
      invalidError: string;
    };
    remoteRef: {
      message: string;
      placeholder: string;
    };
    cloning: (url: string) => string;
    cloneSuccess: string;
    cloneFailed: (url: string) => string;
    nextAction: {
      message: string;
      skip: string;
      cancel: string;
    };
    pathNotExist: (path: string) => string;
    cancelled: string;
  };
  cli: {
    template: {
      removeNameRequired: string;
      unknownSubcommand: (subcommand: string) => string;
      availableCommands: string;
      list: {
        noCachedTemplates: string;
        cachedTemplatesTitle: string;
        source: string;
        cachedAt: string;
        localPath: string;
        unknownTemplate: string;
        path: string;
      };
      update: {
        noCachedTemplates: string;
        updated: string;
        updateFailed: (label: string, error: string) => string;
      };
      remove: {
        deleted: string;
        notFound: (targetLabel: string) => string;
      };
    };
    cache: {
      unknownSubcommand: (subcommand: string) => string;
      availableCommands: string;
      clean: {
        confirmMessage: string;
        cancelled: string;
        cleaned: string;
      };
    };
  };
  generator: {
    inspectorNotSupported: string;
    templateNotFound: (type: string, value: string) => string;
    depConflict: (pkg: string, from: string, to: string) => string;
    devDepConflict: (pkg: string, from: string, to: string) => string;
    scriptConflict: (script: string, existing: string) => string;
  };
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
  css: CSS;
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
    summary?: string;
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
  none: SelectOption;
}

interface CSS {
  message: string;
  tailwindcss: SelectOption;
  sass: SelectOption;
  less: SelectOption;
  none: SelectOption;
  shadcnRequiresTailwind: string;
  tailwindEmotionConflict: (uiLib: string) => string;
}

interface UILibrary {
  message: string;
  antd: SelectOption;
  materialUI: SelectOption;
  shadcn: SelectOption;
  none: SelectOption;
}

interface SelectOption {
  label: string;
  hint?: string;
}
