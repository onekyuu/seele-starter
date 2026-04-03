import type { LocaleConfig } from "../types";

export const zh: LocaleConfig = {
  config: {
    templatePathNotExist: (value, type) =>
      `自定义模板 "${value}"（${type}）路径不存在`,
    fetchTemplateFailed: (label, type, error) =>
      `获取自定义模板 "${label}"（${type}）失败: ${error}`,
    parseError: (configPath) =>
      `配置文件解析失败（JSON 格式错误）：\n  ${configPath}\n  使用内置默认配置。`,
    invalidFormat: (configPath, issues) =>
      `配置文件格式不正确：\n  ${configPath}\n${issues}\n  使用内置默认配置。`,
  },
  tempTemplate: {
    selectSource: (context) => `请选择 ${context} 模板的来源类型：`,
    remote: "远程 Git 仓库",
    local: "本地路径",
    localPath: {
      message: "请输入本地模板路径：",
      placeholder: "例如：./my-template 或 ~/templates/my-template",
      emptyError: "路径不能为空",
    },
    remoteUrl: {
      message: "请输入远程 Git 仓库 URL：",
      placeholder: "https://github.com/my-org/my-template.git",
      emptyError: "URL 不能为空",
      invalidError: "请输入有效的 URL",
    },
    remoteRef: {
      message: "请输入 Git 仓库的分支、标签（留空默认 main）",
      placeholder: "例如：main 或 v1.0.0",
    },
    cloning: (url) => `正在克隆远程模板... ${url}`,
    cloneSuccess: "远程模板克隆成功，本次运行结束后自动清理",
    cloneFailed: (url) => `远程模板${url}克隆失败，请检查 URL 和网络连接`,
    nextAction: {
      message: "请选择下一步操作：",
      skip: "跳过该模板，继续创建项目",
      cancel: "取消本次创建",
    },
    pathNotExist: (path) => `路径不存在：${path}`,
    cancelled: "已取消项目创建",
  },
  cli: {
    template: {
      removeNameRequired:
        "请提供要删除的模板名称：seele-starter template remove <name>",
      unknownSubcommand: (subcommand) => `未知子命令：template ${subcommand}`,
      availableCommands:
        "可用命令：seele-starter template list / add / update [name] / remove <name>",
      list: {
        noCachedTemplates: "暂无已缓存的模板。",
        cachedTemplatesTitle: "已缓存的模板",
        source: "来源",
        cachedAt: "缓存时间",
        localPath: "本地路径",
        unknownTemplate: "未知模板",
        path: "路径",
      },
      update: {
        noCachedTemplates: "暂无已缓存的远程模板。",
        updated: "已更新：",
        updateFailed: (label, error) => `更新失败：${label}\n  ${error}`,
      },
      remove: {
        deleted: "已删除模板缓存：",
        notFound: (targetLabel) => `未找到名称为 "${targetLabel}" 的模板缓存。`,
      },
      add: {
        selectCategory: "选择要添加的模板类型：",
        ui: "UI 库",
        httpClient: "HTTP 客户端",
        addons: "功能插件",
        success: "自定义模板添加成功！",
        cancelled: "操作已取消",
      },
    },
    cache: {
      unknownSubcommand: (subcommand) => `未知子命令：cache ${subcommand}`,
      availableCommands: "可用命令：seele-starter cache clean",
      clean: {
        confirmMessage: "确认清理所有远程模板缓存？此操作不可恢复。",
        cancelled: "已取消",
        cleaned: "已清理所有远程模板缓存。",
      },
    },
  },
  generator: {
    inspectorNotSupported: "Inspector 不支持 Next.js，已跳过。",
    templateNotFound: (type, value) =>
      `未找到模板：${type} "${value}"（不在内置模板或自定义模板中）。`,
    depConflict: (pkg, from, to) =>
      `依赖版本冲突 "${pkg}"：当前为 "${from}"，partial 为 "${to}"，使用 partial 版本。`,
    devDepConflict: (pkg, from, to) =>
      `devDependency 版本冲突 "${pkg}"：当前为 "${from}"，partial 为 "${to}"，使用 partial 版本。`,
    scriptConflict: (script, existing) =>
      `script "${script}" 已存在，保留现有值 "${existing}"。`,
  },
  projectName: {
    message: "项目名称:",
  },
  buildTool: {
    message: "选择构建工具",
    vite: {
      hint: "极速构建，现代化开发体验",
    },
    nextjs: {
      hint: "React 全栈框架，内置 SSR 和 API 路由",
    },
  },
  packageManager: { message: "选择包管理器" },
  useTS: { message: "使用 TypeScript?" },
  withInspector: {
    message: "是否预装点击跳转代码工具?",
    active: "是 (推荐)",
    inactive: "否",
  },
  dataFetching: {
    message: "选择数据请求方案",
    tanstackQuery: {
      label: "TanStack Query (推荐)",
      hint: "完整功能，企业级，支持复杂场景",
    },
    swr: {
      label: "SWR",
      hint: "轻量简洁，适合简单 API 场景",
    },
    none: {
      label: "不使用（手动配置）",
    },
  },
  httpClient: {
    message: "选择 HTTP 客户端",
    fetch: {
      label: "Fetch (推荐)",
      hint: "浏览器内置，零额外体积",
    },
    axios: {
      label: "Axios",
      hint: "功能强大，支持拦截器和进度监控",
    },
    custom: {
      label: "自定义",
      hint: "选择后可配置其他 HTTP 客户端（如自定义 hook 库），配置完成后将保存至 config.json 以供后续使用",
    },
    none: {
      label: "不使用（手动配置）",
    },
  },
  css: {
    message: "选择 CSS 方案",
    tailwindcss: {
      label: "Tailwind CSS",
      hint: "原子化 CSS，v4 零配置",
    },
    sass: { label: "Sass", hint: "CSS 预处理器，支持变量与嵌套" },
    less: { label: "Less", hint: "CSS 预处理器，Ant Design 主题推荐" },
    none: { label: "原生 CSS", hint: "无额外依赖，CSS Custom Properties" },
    shadcnRequiresTailwind: "shadcn/ui 要求 Tailwind CSS",
    tailwindEmotionConflict: (uiLib) =>
      `${uiLib} 使用 CSS-in-JS（Emotion），与 Tailwind preflight 可能产生样式优先级冲突，建议在 ${uiLib} 文档中查阅共存配置。`,
  },
  uiLibrary: {
    message: "选择 UI 库",
    antd: {
      label: "Ant Design",
      hint: "企业级组件库，设计规范完善",
    },
    materialUI: {
      label: "Material-UI",
      hint: "Google Material Design 实现，组件丰富",
    },
    shadcn: {
      label: "shadcn/ui",
      hint: "基于 Radix UI 的 Tailwind CSS 组件库",
    },
    custom: {
      label: "自定义",
      hint: "选择后可配置其他 UI 库（如二次封装 UI 库），配置完成后将保存至 config.json 以供后续使用",
    },
    none: {
      label: "不使用（手动配置）",
    },
  },
  addons: {
    message: "选择要添加的功能",
    custom: {
      label: "自定义",
      hint: "选择后可配置其他功能（如状态管理库、国际化库等），配置完成后将保存至 config.json 以供后续使用",
    },
    none: {
      label: "不使用（手动配置）",
    },
  },
  overwrite: {
    message: "目标目录已存在，如何处理?",
    overwrite: "覆盖",
    merge: "合并",
    cancel: "取消",
  },
  installDeps: {
    message: "是否自动安装依赖?",
    installing: "正在安装依赖...",
    installed: "依赖安装完成！",
    failed: "依赖安装失败，请尝试手动安装。",
  },
  messages: {
    welcome: "🚀 欢迎使用 Seele CLI！",
    cancel: "操作已取消",
    success: "√ 配置收集完成！准备生成的配置如下：",
    nextSteps: "下一步操作:\n",
    generating: "正在生成项目...",
    finished: "项目生成完成！",
    summary: "📦 已配置",
    appliedTemplates: "已应用的模板：",
    noTemplatesApplied: "未应用任何模板。",
    gitInitialized: "Git 仓库初始化完成。",
    gitInitFailed: "Git 仓库初始化失败，请手动执行 'git init'。",
  },
  error: {
    noName: "项目名称不能为空",
    projectNameSpaces: "项目名称不能包含空格",
  },
  addCustomTemplate: {
    name: {
      message: "输入库标识符 (value)：",
      placeholder: "例如：my-ui-lib",
      emptyError: "标识符不能为空",
    },
    label: {
      message: "输入库的显示名称：",
      placeholder: "例如：我的 UI 库",
      emptyError: "显示名称不能为空",
    },
    sourceType: {
      message: "选择来源类型：",
      local: "本地路径",
      remote: "远程 Git 仓库",
    },
    localPath: {
      message: "输入本地模板路径：",
      placeholder: "例如：./my-template 或 ~/templates/my-template",
      emptyError: "路径不能为空",
      notExistError: (path) => `路径不存在：${path}`,
    },
    remoteUrl: {
      message: "输入远程 Git 仓库 URL：",
      placeholder: "https://github.com/my-org/my-template.git",
      emptyError: "URL 不能为空",
      invalidError: "请输入有效的 URL",
    },
    remoteRef: {
      message: "输入 Git 分支或标签（留空默认 main）：",
      placeholder: "例如：main 或 v1.0.0",
    },
    remote: {
      cloning: (url) => `正在克隆远程模板... ${url}`,
      cloneSuccess: "远程模板克隆成功，本次运行结束后自动清理",
      cloneFailed: (url) => `远程模板${url}克隆失败，请检查 URL 和网络连接`,
    },
    saving: "正在保存自定义模板配置...",
    saveSuccess: "自定义模板配置保存成功！",
    saveFailed: (error) => `保存自定义模板配置失败: ${error}`,
  },
};
