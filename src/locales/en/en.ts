import type { LocaleConfig } from "../types";

export const en: LocaleConfig = {
  config: {
    templatePathNotExist: (value, type) => `Custom Template "${value}" (${type}) path does not exist`,
    fetchTemplateFailed: (label, type, error) => `Failed to fetch remote template "${label}" (${type}): ${error}`,
    parseError: (configPath) => `Failed to parse config file (invalid JSON):\n  ${configPath}\n  Using built-in defaults.`,
    invalidFormat: (configPath, issues) => `Config file has invalid format:\n  ${configPath}\n${issues}\n  Using built-in defaults.`,
  },
  cli: {
    template: {
      removeNameRequired: "Template name is required: seele-starter template remove <name>",
      unknownSubcommand: (subcommand) => `Unknown subcommand: template ${subcommand}`,
      availableCommands: "Available commands: seele-starter template list / update [name] / remove <name>",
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
    },
    cache: {
      unknownSubcommand: (subcommand) => `Unknown subcommand: cache ${subcommand}`,
      availableCommands: "Available commands: seele-starter cache clean",
      clean: {
        confirmMessage: "Confirm to clean all remote template cache? This action cannot be undone.",
        cancelled: "Cancelled",
        cleaned: "All remote template cache cleaned.",
      },
    },
  },
  generator: {
    inspectorNotSupported: "Inspector is not supported for Next.js. Skipping inspector setup.",
    templateNotFound: (type, value) => `Template for ${type} "${value}" not found in built-in or custom templates.`,
    depConflict: (pkg, from, to) => `Dependency version conflict for "${pkg}": target has "${from}", partial has "${to}". Using partial version.`,
    devDepConflict: (pkg, from, to) => `DevDependency version conflict for "${pkg}": target has "${from}", partial has "${to}". Using partial version.`,
    scriptConflict: (script, existing) => `Script conflict for "${script}": keeping existing value "${existing}".`,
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
  },
  css: {
    message: "Select CSS Solution",
    tailwindcss: {
      label: "Tailwind CSS",
      hint: "Atomic CSS, v4 Zero Configuration",
    },
    sass: { label: "Sass", hint: "CSS preprocessor with variables and nesting" },
    less: { label: "Less", hint: "CSS preprocessor, recommended for Ant Design theming" },
    none: { label: "Plain CSS", hint: "No extra dependencies, CSS Custom Properties" },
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
  },
  error: {
    noName: "Project name cannot be empty",
    projectNameSpaces: "Project name cannot contain spaces",
  },
};
