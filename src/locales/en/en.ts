import type { LocaleConfig } from "../types";

export const en: LocaleConfig = {
  config: {
    templatePathNotExist: (value, type) =>
      `Custom Template "${value}" (${type}) path does not exist`,
    fetchTemplateFailed: (label, type, error) =>
      `Failed to fetch remote template "${label}" (${type}): ${error}`,
    parseError: (configPath) =>
      `Failed to parse config file (invalid JSON):\n  ${configPath}\n  Using built-in defaults.`,
    invalidFormat: (configPath, issues) =>
      `Config file has invalid format:\n  ${configPath}\n${issues}\n  Using built-in defaults.`,
  },
  tempTemplate: {
    selectSource: (context) => `Select ${context} template source:`,
    remote: "Remote Git Repository",
    local: "Local Path",
    localPath: {
      message: "Enter local template path:",
      placeholder: "e.g. ./my-template or ~/templates/my-template",
      emptyError: "Path cannot be empty",
    },
    remoteUrl: {
      message: "Enter remote Git repository URL:",
      placeholder: "https://github.com/my-org/my-template.git",
      emptyError: "URL cannot be empty",
      invalidError: "Please enter a valid URL",
    },
    remoteRef: {
      message: "Enter Git branch or tag (leave empty for main):",
      placeholder: "e.g. main or v1.0.0",
    },
    cloning: (url) => `Cloning remote template... ${url}`,
    cloneSuccess:
      "Remote template cloned successfully, will be cleaned up after this run",
    cloneFailed: (url) =>
      `Failed to clone remote template ${url}, please check URL and network connection`,
    nextAction: {
      message: "Select next action:",
      skip: "Skip this template, continue creating project",
      cancel: "Cancel project creation",
    },
    pathNotExist: (path) => `Path does not exist: ${path}`,
    cancelled: "Project creation cancelled",
  },
  cli: {
    template: {
      removeNameRequired:
        "Template name is required: seele-starter template remove <name>",
      unknownSubcommand: (subcommand) =>
        `Unknown subcommand: template ${subcommand}`,
      availableCommands:
        "Available commands: seele-starter template list / add / update [name] / remove <name>",
      list: {
        noCachedTemplates: "No cached templates found.",
        cachedTemplatesTitle: "Cached Templates",
        source: "Source",
        cachedAt: "Cached at",
        localPath: "Local path",
        unknownTemplate: "Unknown template",
        path: "Path",
      },
      update: {
        noCachedTemplates: "No cached remote templates.",
        updated: "Updated:",
        updateFailed: (label, error) => `Update failed: ${label}\n  ${error}`,
      },
      remove: {
        deleted: "Template cache deleted:",
        notFound: (targetLabel) => `Template cache not found: "${targetLabel}"`,
      },
      add: {
        selectCategory: "Select template category to add:",
        ui: "UI Library",
        httpClient: "HTTP Client",
        addons: "Add-ons",
        success: "Template added successfully!",
        cancelled: "Operation cancelled",
      },
    },
    cache: {
      unknownSubcommand: (subcommand) =>
        `Unknown subcommand: cache ${subcommand}`,
      availableCommands: "Available commands: seele-starter cache clean",
      clean: {
        confirmMessage:
          "Confirm to clean all remote template cache? This action cannot be undone.",
        cancelled: "Cancelled",
        cleaned: "All remote template cache cleaned.",
      },
    },
  },
  generator: {
    inspectorNotSupported:
      "Inspector is not supported for Next.js. Skipping inspector setup.",
    templateNotFound: (type, value) =>
      `Template for ${type} "${value}" not found in built-in or custom templates.`,
    depConflict: (pkg, from, to) =>
      `Dependency version conflict for "${pkg}": target has "${from}", partial has "${to}". Using partial version.`,
    devDepConflict: (pkg, from, to) =>
      `DevDependency version conflict for "${pkg}": target has "${from}", partial has "${to}". Using partial version.`,
    scriptConflict: (script, existing) =>
      `Script conflict for "${script}": keeping existing value "${existing}".`,
  },
  projectName: { message: "Project Name:" },
  buildTool: {
    message: "Select Build Tool",
    vite: {
      hint: "Blazing fast build, modern development experience",
    },
    nextjs: {
      hint: "Full-stack React framework with built-in SSR and API routing",
    },
  },
  packageManager: { message: "Select Package Manager" },
  useTS: { message: "Use TypeScript?" },
  withInspector: {
    message: "Add Click-to-Component Inspector?",
    active: "Yes (Recommended)",
    inactive: "No",
  },
  dataFetching: {
    message: "Selecting a Data Request Solution",
    tanstackQuery: {
      label: "TanStack Query (Recommended)",
      hint: "Full-featured, enterprise-grade, supporting complex scenarios.",
    },
    swr: {
      label: "SWR",
      hint: "Lightweight and concise, suitable for simple API scenarios.",
    },
    none: {
      label: "Without (manual configuration)",
    },
  },
  httpClient: {
    message: "Select HTTP client",
    fetch: {
      label: "Fetch (Recommended)",
      hint: "Browser build-in, zero extra size.",
    },
    axios: {
      label: "Axios",
      hint: "Powerful functionality, supports interceptors and progress monitoring.",
    },
    custom: {
      label: "Custom",
      hint: "After selection, you can configure other HTTP clients (e.g. custom hook libraries). The configuration will be saved to config.json for future use.",
    },
    none: {
      label: "Without (manual configuration)",
    },
  },
  css: {
    message: "Select CSS Solution",
    tailwindcss: {
      label: "Tailwind CSS",
      hint: "Atomic CSS, v4 Zero Configuration",
    },
    sass: {
      label: "Sass",
      hint: "CSS preprocessor with variables and nesting",
    },
    less: {
      label: "Less",
      hint: "CSS preprocessor, recommended for Ant Design theming",
    },
    none: {
      label: "Plain CSS",
      hint: "No extra dependencies, CSS Custom Properties",
    },
    shadcnRequiresTailwind: "shadcn/ui requires Tailwind CSS",
    tailwindEmotionConflict: (uiLib) =>
      `${uiLib} uses CSS-in-JS (Emotion), which may conflict with Tailwind's preflight styles. Check the ${uiLib} docs for co-existence configuration.`,
  },
  uiLibrary: {
    message: "Select UI Library",
    antd: {
      label: "Ant Design",
      hint: "Enterprise-grade component library with a well-designed specification.",
    },
    materialUI: {
      label: "Material-UI",
      hint: "Google Material Design implementation with rich components.",
    },
    shadcn: {
      label: "shadcn/ui",
      hint: "Tailwind CSS component library based on Radix UI.",
    },
    custom: {
      label: "Custom",
      hint: "After selection, you can configure other UI libraries. The configuration will be saved to config.json for future use.",
    },
    none: {
      label: "Without (manual configuration)",
    },
  },
  addons: {
    message: "Select Add-ons to include",
    custom: {
      label: "Custom Add-on",
      hint: "After selection, you can configure other add-ons. The configuration will be saved to config.json for future use.",
    },
    none: {
      label: "Without (manual configuration)",
    },
  },
  overwrite: {
    message: "Target directory is not empty. How do you want to proceed?",
    overwrite: "Overwrite",
    merge: "Merge",
    cancel: "Cancel",
  },
  installDeps: {
    message: "Install dependencies after generation?",
    installing: "Installing dependencies...",
    installed: "Dependencies installed!",
    failed: "Failed to install dependencies. Please try installing manually.",
  },
  messages: {
    welcome: "🚀 Welcome to Seele CLI!",
    cancel: "Operation cancelled",
    success: "√ Configuration collected! Preparing to generate:",
    nextSteps: "Next steps:\n",
    generating: "Generating project...",
    finished: "Project generated!",
    summary: "📦 Configuration Summary",
    appliedTemplates: "Applied templates:",
    noTemplatesApplied: "No templates applied.",
    gitInitialized: "Git repository initialized.",
    gitInitFailed:
      "Failed to initialize git repository. Run 'git init' manually.",
  },
  error: {
    noName: "Project name cannot be empty",
    projectNameSpaces: "Project name cannot contain spaces",
  },
  addCustomTemplate: {
    name: {
      message: "Enter library identifier (value):",
      placeholder: "e.g. my-ui-lib",
      emptyError: "Identifier cannot be empty",
    },
    label: {
      message: "Enter library display name (label):",
      placeholder: "e.g. My UI Library",
      emptyError: "Display name cannot be empty",
    },
    sourceType: {
      message: "Select source type:",
      local: "Local Path",
      remote: "Remote Git Repository",
    },
    localPath: {
      message: "Enter local template path:",
      placeholder: "e.g. ./my-template or ~/templates/my-template",
      emptyError: "Path cannot be empty",
      notExistError: (path) => `Path does not exist: ${path}`,
    },
    remoteUrl: {
      message: "Enter remote Git repository URL:",
      placeholder: "e.g. https://github.com/my-org/my-template.git",
      emptyError: "URL cannot be empty",
      invalidError: "Please enter a valid URL",
    },
    remoteRef: {
      message: "Enter Git branch or tag (leave empty for main):",
      placeholder: "e.g. main or v1.0.0",
    },
    remote: {
      cloning: (url) => `Cloning remote template... ${url}`,
      cloneSuccess:
        "Remote template cloned successfully, will be cleaned up after this run",
      cloneFailed: (url) =>
        `Failed to clone remote template ${url}, please check URL and network connection`,
    },
    saving: "Saving custom template configuration...",
    saveSuccess: "Custom template configuration saved successfully!",
    saveFailed: (error) =>
      `Failed to save custom template configuration: ${error}`,
  },
};
