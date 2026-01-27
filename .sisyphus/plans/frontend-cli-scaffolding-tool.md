# 前端项目脚手架 CLI 实现路线图

## 项目概述

创建一个类似 Vite 或 Next.js 的交互式前端项目脚手架 CLI 工具。

基于对 Vite、Next.js、Astro、Cloudflare Workers 等主流工具的深度研究。

---

## 第一阶段：项目基础结构

### 步骤 1.1：初始化 CLI 项目

**目标**: 创建可执行的 npm 包基础结构

**所需工具**:
- `tsup` - TypeScript 打包工具（支持 ESM + shebang banner）
- TypeScript 基础配置

**项目结构**:
```
create-my-app/
├── package.json          # 配置 "type": "module", "bin" 字段
├── tsconfig.json
├── src/
│   └── index.ts         # CLI 入口（需添加 #!/usr/bin/env node）
└── templates/           # 模板目录
```

**关键配置点**:
- package.json 的 `"type": "module"` 启用 ESM
- package.json 的 `"bin"` 指定命令入口
- tsup 配置 `banner: { js: '#!/usr/bin/env node' }` 添加 shebang
- package.json 的 `"files"` 包含 dist 和 templates

---

## 第二阶段：交互式提示系统

### 步骤 2.1：选择和安装提示库

**目标**: 实现美观的终端交互界面

**推荐工具**: `@clack/prompts` + `picocolors`

**为什么选 @clack/prompts**:
- 现代化 UI 设计
- TypeScript 原生支持
- 轻量级（vs inquirer）
- 支持 `group()` 模式（多提示顺序执行）
- 被 Astro、Cloudflare、Typebot 等使用

**替代方案**:
- `prompts` - 轻量级，Vite 使用
- `inquirer` - 经典方案，功能最全
- `@inquirer/prompts` - 新版模块化 inquirer

### 步骤 2.2：设计提示流程

**目标**: 收集用户的项目配置选项

**需要实现的提示类型**:
1. **text** - 项目名称输入（带验证）
2. **select** - 单选（框架、变体、包管理器）
3. **multiselect** - 多选（功能特性）
4. **confirm** - 确认（Git 初始化、安装依赖）

**关键实现点**:
- 使用 `p.group()` 将提示组合，支持取消处理
- 动态提示：基于前一个选择显示不同选项（如框架 → 变体）
- 输入验证：项目名格式、路径合法性
- 取消处理：`onCancel` 钩子优雅退出

---

## 第三阶段：模板系统

### 步骤 3.1：设计模板目录结构

**目标**: 组织多框架、多变体的项目模板

**目录结构**:
```
templates/
├── react-ts/           # React + TypeScript
├── react-js/           # React + JavaScript
├── vue-ts/
├── svelte-ts/
└── ...
```

**特殊文件命名**（避免 npm publish 问题）:
- `_gitignore` → `.gitignore`
- `_npmrc` → `.npmrc`
- `_eslintrc.json` → `.eslintrc.json`

### 步骤 3.2：定义模板元数据

**目标**: 管理模板配置和关系

**需要定义**:
- 框架列表（name, display, color）
- 变体列表（每个框架的 TypeScript/JavaScript 版本）
- 文件重命名映射表
- 模板依赖关系

---

## 第四阶段：文件操作系统

### 步骤 4.1：实现文件工具函数

**目标**: 安全地复制和修改项目文件

**所需工具**: `fs-extra`
- 比 Node.js 原生 fs 更强大
- Promise API
- 递归操作支持

**需要实现的功能**:
1. **递归复制目录** - 复制模板到目标位置
2. **文件重命名** - 处理特殊文件（_gitignore → .gitignore）
3. **package.json 修改** - 更新项目名、添加依赖
4. **目录检查** - 判断目录是否为空、是否存在
5. **名称验证** - 验证和转换包名格式

**关键实现点**:
- 复制时处理文件重命名映射
- package.json 修改要保持格式（spaces: 2）
- 支持覆盖确认流程

---

## 第五阶段：包管理器集成

### 步骤 5.1：实现包管理器检测

**目标**: 自动识别用户的包管理器偏好

**检测策略**（优先级从高到低）:
1. **环境变量检测** - `process.env.npm_config_user_agent`
2. **Lock 文件检测** - 查找 `bun.lockb`, `pnpm-lock.yaml`, `yarn.lock`
3. **默认回退** - npm

**支持的包管理器**:
- npm
- yarn
- pnpm
- bun

### 步骤 5.2：实现依赖安装

**目标**: 根据用户选择自动安装依赖

**所需工具**: `execa`
- 更好的子进程执行库
- Promise API
- 更好的错误处理

**需要实现**:
- 为每个包管理器定义命令映射（install, run, exec）
- 执行安装命令时显示输出（`stdio: 'inherit'`）
- 处理安装失败情况

---

## 第六阶段：Git 集成

### 步骤 6.1：实现 Git 初始化

**目标**: 自动初始化 Git 仓库并创建初始提交

**所需工具**: `execa`

**需要实现的功能**:
1. **检查 Git 是否已安装**
2. **检查是否已在 Git 仓库中** - 避免嵌套仓库
3. **检测 Git 版本** - 2.28+ 支持 `git init -b main`
4. **初始化仓库** - 创建 main 分支
5. **初始提交** - `git add -A` + `git commit`

**错误处理**:
- Git 未安装 - 跳过并提示
- 已在仓库中 - 询问用户是否跳过
- 初始化失败 - 警告但不中断流程

---

## 第七阶段：脚手架主流程

### 步骤 7.1：整合所有模块

**目标**: 串联提示、文件复制、依赖安装等步骤

**流程顺序**:
1. **解析命令行参数** - 获取目标目录
2. **运行交互式提示** - 收集配置
3. **目录检查** - 存在则询问覆盖
4. **复制模板** - 使用 `p.tasks()` 显示进度
5. **修改 package.json** - 更新项目配置
6. **Git 初始化**（可选）
7. **安装依赖**（可选）
8. **显示后续步骤** - 使用 `p.note()`

**进度显示工具**: `@clack/prompts` 的 `tasks()` API
- 显示多个任务的执行状态
- 支持子消息更新（如"解析依赖..."）
- 支持条件执行（enabled 字段）

---

## 第八阶段：高级功能（可选）

### 步骤 8.1：远程模板支持

**目标**: 从 GitHub 等远程仓库下载模板

**所需工具**: `degit`
- tiged 的替代品
- 支持 GitHub/GitLab/BitBucket
- 支持子目录（如 `user/repo/subdirectory`）
- 无需 Git 客户端

**使用场景**:
- 模板托管在独立仓库
- 支持社区模板
- 减小 npm 包体积

### 步骤 8.2：模板变量替换

**目标**: 动态生成个性化文件内容

**实现方式**:
- 在模板文件中使用占位符（如 `{{projectName}}`）
- 复制后读取文件并替换变量
- 支持复杂表达式（条件、循环）

**可选工具**:
- 简单替换：正则表达式
- 复杂模板：`mustache`, `ejs`, `handlebars`

### 步骤 8.3：条件文件生成

**目标**: 根据用户选择动态添加配置文件

**示例**:
- 选择 ESLint → 生成 `.eslintrc.json`
- 选择 Prettier → 生成 `.prettierrc`
- 选择路由 → 添加路由配置文件

### 步骤 8.4：后处理钩子

**目标**: 模板安装后执行自定义脚本

**应用场景**:
- 运行代码生成器
- 初始化数据库
- 下载额外资源
- 设置开发环境

---

## 第九阶段：测试和发布

### 步骤 9.1：本地测试

**目标**: 验证 CLI 工具在本地运行正常

**测试方法**:
1. **npm link** - 将本地包链接到全局
2. **直接执行** - `node dist/index.js`
3. **测试不同场景** - 各种提示组合、边界情况

### 步骤 9.2：发布到 npm

**目标**: 让用户可以通过 npm/npx 使用

**发布前检查**:
- [ ] `package.json` 的 `files` 字段正确
- [ ] `bin` 字段指向正确的入口
- [ ] 模板文件都包含在内
- [ ] README 和许可证完整
- [ ] 版本号符合语义化规范

**发布命令**:
```bash
npm publish
# 或使用 scoped package
npm publish --access public
```

**测试发布**:
```bash
npx create-my-app my-test-project
```

---

## 架构总结

```
用户执行命令
    ↓
CLI 入口 (index.ts)
    ↓
交互式提示 (prompts.ts) ← 使用 @clack/prompts
    ↓
收集配置信息
    ↓
脚手架流程 (scaffold.ts)
    ├─→ 文件操作 (utils/files.ts) ← fs-extra
    ├─→ 包管理器 (utils/package-manager.ts) ← execa
    └─→ Git 初始化 (utils/git.ts) ← execa
    ↓
显示后续步骤
```

---

## 核心依赖总结

| 工具 | 用途 | 优先级 |
|-----|------|--------|
| `@clack/prompts` | 交互式提示 | 必需 |
| `picocolors` | 终端颜色 | 必需 |
| `fs-extra` | 文件操作 | 必需 |
| `execa` | 执行命令 | 必需 |
| `tsup` | 构建工具 | 必需 |
| `degit` | 远程模板 | 可选 |

---

## 参考实现（已研究）

- ✅ **Vite create-vite** - 模板结构、文件复制
- ✅ **Next.js create-next-app** - 包管理器检测、依赖安装
- ✅ **Astro create-astro** - Git 初始化、提示流程
- ✅ **Cloudflare Workers** - 包管理器命令映射
- ✅ **Nx create-nx-workspace** - 复杂提示逻辑
- ✅ **Instant create-instant-app** - degit 远程模板

---

## 研究数据来源

本路线图基于以下来源的深度分析：

### 官方文档
- @clack/prompts 官方文档和使用示例
- Context7 library documentation

### GitHub 代码库研究
通过 grep.app 搜索分析了以下项目的实现：
- vitejs/vite (create-vite)
- vercel/next.js (create-next-app)
- withastro/astro (create-astro)
- cloudflare/workers-sdk (create-cloudflare)
- nrwl/nx (create-nx-workspace)
- instantdb/instant (create-instant-app)
- mastra-ai/mastra (CLI 实现)
- 以及其他 30+ 个 CLI 工具实现

### 关键发现
1. **@clack/prompts** 是现代 CLI 的首选（被 10+ 主流工具使用）
2. **degit** 是远程模板下载的标准方案
3. **特殊文件命名**（_gitignore）是避免 npm 发布问题的通用模式
4. **包管理器检测**的三层策略是业界标准
5. **tsup banner 配置**是添加 shebang 的最佳实践
