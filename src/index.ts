#!/usr/bin/env node
import * as p from "@clack/prompts";
import color from "picocolors";
import { generate } from "./generator";
import { locales } from "./locales";
import {
  DataFetchingOption,
  HttpClientOption,
  LocaleConfig,
  PackageManagerOption,
  UILibraryOption,
} from "./locales/types";
async function init() {
  console.clear();
  p.intro(color.bgCyan(color.black(" Seele Starter")));
  const lang = await p.select({
    message: "Select your language / 选择你的语言 / 言語を選択してください",
    options: [
      { value: "en", label: "English" },
      { value: "zh", label: "中文" },
      { value: "ja", label: "日本語" },
    ],
  });
  if (p.isCancel(lang)) {
    p.cancel("Operation cancelled");
    process.exit(0);
  }
  const t: LocaleConfig = locales[lang as keyof typeof locales];

  const project = await p.group(
    {
      name: () =>
        p.text({
          message: t.projectName.message,
          placeholder: "my-seele-app",
          defaultValue: "my-seele-app",
          validate: (value) => {
            if (!value) return t.error.noName;
            if (value.includes(" ")) return t.error.projectNameSpaces;
          },
        }),
      packageManager: () =>
        p.select({
          message: t.packageManager.message,
          options: [
            {
              value: PackageManagerOption.NPM,
              label: PackageManagerOption.NPM,
            },
            {
              value: PackageManagerOption.Yarn,
              label: PackageManagerOption.Yarn,
            },
            {
              value: PackageManagerOption.PNPM,
              label: PackageManagerOption.PNPM,
            },
          ],
        }),
      useTS: () =>
        p.confirm({
          message: t.useTS.message,
          initialValue: true,
        }),
      withInspector: () =>
        p.confirm({
          message: t.withInspector.message,
          initialValue: true,
          active: t.withInspector.active,
          inactive: t.withInspector.inactive,
        }),
      dataFetching: () =>
        p.select({
          message: t.dataFetching.message,
          options: [
            {
              value: DataFetchingOption.TanstackQuery,
              label: t.dataFetching.tanstackQuery.label,
              hint: t.dataFetching.tanstackQuery.hint,
            },
            {
              value: DataFetchingOption.SWR,
              label: t.dataFetching.swr.label,
              hint: t.dataFetching.swr.hint,
            },
            {
              value: DataFetchingOption.None,
              label: t.dataFetching.none.label,
              hint: t.dataFetching.none.hint,
            },
          ],
          initialValue: DataFetchingOption.TanstackQuery,
        }),
    },
    {
      onCancel: () => {
        p.cancel(t.messages.cancel);
        process.exit(0);
      },
    },
  );

  let httpClient = HttpClientOption.Fetch;
  if (project.dataFetching !== "none") {
    const httpClientResult = await p.select({
      message: t.httpClient.message,
      options: [
        {
          value: HttpClientOption.Fetch,
          label: t.httpClient.fetch.label,
          hint: t.httpClient.fetch.hint,
        },
        {
          value: HttpClientOption.Axios,
          label: t.httpClient.axios.label,
          hint: t.httpClient.axios.hint,
        },
      ],
      initialValue: HttpClientOption.Fetch,
    });

    if (p.isCancel(httpClientResult)) {
      p.cancel(t.messages.cancel);
      process.exit(0);
    }

    httpClient = httpClientResult;
  }

  const uiLibraryResult = await p.select({
    message: t.uiLibrary.message,
    options: [
      {
        value: UILibraryOption.TailwindCSS,
        label: t.uiLibrary.tailwindcss.label,
        hint: t.uiLibrary.tailwindcss.hint,
      },
      {
        value: UILibraryOption.AntD,
        label: t.uiLibrary.antd.label,
        hint: t.uiLibrary.antd.hint,
      },
      {
        value: UILibraryOption.MaterialUI,
        label: t.uiLibrary.materialUI.label,
        hint: t.uiLibrary.materialUI.hint,
      },
      {
        value: UILibraryOption.Shadcn,
        label: t.uiLibrary.shadcn.label,
        hint: t.uiLibrary.shadcn.hint,
      },
      {
        value: UILibraryOption.None,
        label: t.uiLibrary.none.label,
        hint: t.uiLibrary.none.hint,
      },
    ],
    initialValue: UILibraryOption.TailwindCSS,
  });

  if (p.isCancel(uiLibraryResult)) {
    p.cancel(t.messages.cancel);
    process.exit(0);
  }

  const uiLibrary = uiLibraryResult;

  const s = p.spinner();
  s.start(t.messages.generating || "Generating project...");

  // await generate({
  //   projectName: project.name,
  //   packageManager: project.packageManager,
  //   useTS: project.useTS,
  //   withInspector: project.withInspector,
  //   dataFetching: project.dataFetching,
  //   httpClient,
  //   uiLibrary,
  // });
  s.stop(t.messages.finished || "Project generated!");
  const nextSteps = `cd ${project.name}\n${project.packageManager} install\n${project.packageManager} run dev`;
  p.note(nextSteps, t.messages.nextSteps || "Next steps");
  p.outro(color.green(t.messages.success));
  console.log({ ...project, httpClient, uiLibrary });
}

init().catch(console.error);
