import * as p from "@clack/prompts";
import {
  BuildToolOption,
  PackageManagerOption,
} from "../../types";
import type { LocaleConfig } from "../../locales/types";

export interface BasicAnswers {
  name: string;
  buildTool: BuildToolOption;
  packageManager: PackageManagerOption;
  useTS: boolean;
}

export async function promptBasic(t: LocaleConfig): Promise<BasicAnswers> {
  const result = await p.group(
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
      buildTool: () =>
        p.select({
          message: t.buildTool.message,
          options: [
            {
              value: BuildToolOption.Vite,
              label: "Vite",
              hint: t.buildTool.vite.hint,
            },
            {
              value: BuildToolOption.NextJS,
              label: "Next.js",
              hint: t.buildTool.nextjs.hint,
            },
          ],
          initialValue: BuildToolOption.Vite,
        }),
      packageManager: () =>
        p.select({
          message: t.packageManager.message,
          options: [
            { value: PackageManagerOption.NPM, label: PackageManagerOption.NPM },
            { value: PackageManagerOption.Yarn, label: PackageManagerOption.Yarn },
            { value: PackageManagerOption.PNPM, label: PackageManagerOption.PNPM },
          ],
        }),
      useTS: () =>
        p.confirm({
          message: t.useTS.message,
          initialValue: true,
        }),
    },
    {
      onCancel: () => {
        p.cancel(t.messages.cancel);
        process.exit(0);
      },
    }
  );

  return result;
}
