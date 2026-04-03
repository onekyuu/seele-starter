import fs from "fs-extra";
import path from "node:path";
import { BuildToolOption, DataFetchingOption, UILibraryOption } from "../types";

export interface ProvidersOptions {
  buildTool: BuildToolOption | string;
  dataFetching: DataFetchingOption;
  uiLibrary: UILibraryOption | string;
  useTS: boolean;
}

/**
 * Generates `src/providers.tsx` (or `.jsx`) that composes all selected
 * React provider layers (data-fetching + UI library) into a single
 * `<Providers>` component.
 *
 * The base `main.tsx` and Next.js `layout.tsx` both import this component,
 * so every module only needs to describe its own provider — the generator
 * assembles the final nesting order here.
 *
 * Provider nesting order (outermost → innermost):
 *   TanStack QueryClientProvider / SWRConfig → UI library provider → children
 *
 * ReactQueryDevtools is rendered as a sibling of children, inside
 * QueryClientProvider but after children.
 */
export async function generateProvidersFile(
  targetDir: string,
  options: ProvidersOptions,
): Promise<void> {
  const { buildTool, dataFetching, uiLibrary, useTS } = options;
  const isNextJS = buildTool === BuildToolOption.NextJS;
  const ext = useTS ? "tsx" : "jsx";
  const filePath = path.join(targetDir, "src", `providers.${ext}`);

  const hasTanstack = dataFetching === DataFetchingOption.TanstackQuery;
  const hasSWR = dataFetching === DataFetchingOption.SWR;
  const hasAntD = uiLibrary === UILibraryOption.AntD;
  const hasMUI = uiLibrary === UILibraryOption.MaterialUI;
  const hasClientProviders = hasTanstack || hasSWR || hasAntD || hasMUI;

  const content = buildProvidersContent({
    isNextJS,
    useTS,
    hasTanstack,
    hasSWR,
    hasAntD,
    hasMUI,
    hasClientProviders,
  });

  await fs.ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, content, "utf-8");
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

interface Ctx {
  isNextJS: boolean;
  useTS: boolean;
  hasTanstack: boolean;
  hasSWR: boolean;
  hasAntD: boolean;
  hasMUI: boolean;
  hasClientProviders: boolean;
}

/** Returns `n` spaces — used for JSX indentation. */
function s(n: number): string {
  return " ".repeat(n);
}

function buildProvidersContent(ctx: Ctx): string {
  const { isNextJS, useTS, hasTanstack, hasSWR, hasAntD, hasMUI, hasClientProviders } = ctx;

  const childrenParam = useTS
    ? "{ children }: { children: ReactNode }"
    : "{ children }";

  // ------------------------------------------------------------------
  // Passthrough: no client providers needed
  // ------------------------------------------------------------------
  if (!hasClientProviders) {
    const lines: string[] = [];
    if (useTS) {
      lines.push("import type { ReactNode } from 'react'", "");
    }
    lines.push(
      `export function Providers(${childrenParam}) {`,
      "  return <>{children}</>",
      "}",
      "",
    );
    return lines.join("\n");
  }

  // ------------------------------------------------------------------
  // With providers
  // ------------------------------------------------------------------
  const lines: string[] = [];

  // 'use client' is required in Next.js App Router for any component that
  // uses React context, state, or third-party providers.
  if (isNextJS) {
    lines.push("'use client'", "");
  }

  // --- Imports -------------------------------------------------------
  if (useTS) {
    lines.push("import type { ReactNode } from 'react'");
  }

  // TanStack needs useState in Next.js to avoid sharing QueryClient across requests.
  if (hasTanstack && isNextJS) {
    lines.push("import { useState } from 'react'");
  }

  if (hasTanstack) {
    if (isNextJS) {
      lines.push(
        "import { QueryClient, QueryClientProvider } from '@tanstack/react-query'",
      );
    } else {
      // Vite: use a module-level singleton from lib/query-client.ts
      lines.push("import { QueryClientProvider } from '@tanstack/react-query'");
      lines.push("import { queryClient } from '@/lib/query-client'");
    }
    lines.push(
      "import { ReactQueryDevtools } from '@tanstack/react-query-devtools'",
    );
  }

  if (hasSWR) {
    lines.push("import { SWRConfig } from 'swr'");
  }

  if (hasAntD) {
    lines.push("import { ConfigProvider } from 'antd'");
    lines.push("import zhCN from 'antd/locale/zh_CN'");
  }

  if (hasMUI) {
    lines.push("import { ThemeProvider, CssBaseline } from '@mui/material'");
    lines.push("import { theme } from '@/theme'");
  }

  lines.push("");

  // --- Component -----------------------------------------------------
  lines.push(`export function Providers(${childrenParam}) {`);

  // Next.js requires per-request QueryClient via useState to prevent
  // shared state between server-side renders.
  if (hasTanstack && isNextJS) {
    lines.push(
      `  const [queryClient] = useState(`,
      `    () =>`,
      `      new QueryClient({`,
      `        defaultOptions: { queries: { staleTime: 60 * 1000, retry: 1 } },`,
      `      }),`,
      `  )`,
    );
  }

  lines.push(`  return (`);

  // --- JSX provider tree (open tags, outermost first) ----------------
  let i = 4; // current indent level

  if (hasTanstack) {
    lines.push(`${s(i)}<QueryClientProvider client={queryClient}>`);
    i += 2;
  }

  if (hasSWR) {
    const urlType = useTS ? ": string" : "";
    lines.push(
      `${s(i)}<SWRConfig`,
      `${s(i + 2)}value={{`,
      `${s(i + 4)}fetcher: (url${urlType}) => fetch(url).then((res) => res.json()),`,
      `${s(i + 4)}revalidateOnFocus: false,`,
      `${s(i + 2)}}}`,
      `${s(i)}>`,
    );
    i += 2;
  }

  if (hasAntD) {
    lines.push(`${s(i)}<ConfigProvider locale={zhCN}>`);
    i += 2;
  }

  if (hasMUI) {
    lines.push(`${s(i)}<ThemeProvider theme={theme}>`);
    i += 2;
    lines.push(`${s(i)}<CssBaseline />`);
  }

  // Children
  lines.push(`${s(i)}{children}`);

  // --- JSX provider tree (close tags, innermost first) ---------------

  if (hasMUI) {
    i -= 2;
    lines.push(`${s(i)}</ThemeProvider>`);
  }

  if (hasAntD) {
    i -= 2;
    lines.push(`${s(i)}</ConfigProvider>`);
  }

  if (hasSWR) {
    i -= 2;
    lines.push(`${s(i)}</SWRConfig>`);
  }

  if (hasTanstack) {
    // Devtools are siblings of children, inside QueryClientProvider.
    lines.push(`${s(i)}<ReactQueryDevtools initialIsOpen={false} />`);
    i -= 2;
    lines.push(`${s(i)}</QueryClientProvider>`);
  }

  lines.push(`  )`, `}`, ``);

  return lines.join("\n");
}
