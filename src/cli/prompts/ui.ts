import * as p from "@clack/prompts";
import { CSSOption, UILibraryOption, BuildToolOption } from "../../types";
import type { LocaleConfig } from "../../locales/types";
import type { UserConfig } from "../../config/validator";
import { mergeUIOptions } from "../../config/merger";
import { CUSTOM_TEMPLATE_SENTINEL } from "../../constants";
import { promptAddCustomTemplate } from "./addCustomTemplate";

export interface UIAnswers {
  cssOption: CSSOption;
  uiLibrary: UILibraryOption | string;
  withInspector: boolean;
}

function getUICompatibility(
  uiValue: UILibraryOption | string,
  cssOption: CSSOption,
  t: LocaleConfig,
): { disabled: boolean; reason?: string } {
  if (
    uiValue === UILibraryOption.Shadcn &&
    cssOption !== CSSOption.TailwindCSS
  ) {
    return { disabled: true, reason: t.css.shadcnRequiresTailwind };
  }
  return { disabled: false };
}

export async function promptUI(
  t: LocaleConfig,
  userConfig: UserConfig,
  buildTool: BuildToolOption,
): Promise<UIAnswers> {
  const cssOption = await p.select({
    message: t.css.message,
    options: [
      {
        value: CSSOption.TailwindCSS,
        label: t.css.tailwindcss.label,
        hint: t.css.tailwindcss.hint,
      },
      {
        value: CSSOption.Sass,
        label: t.css.sass.label,
        hint: t.css.sass.hint,
      },
      {
        value: CSSOption.Less,
        label: t.css.less.label,
        hint: t.css.less.hint,
      },
      {
        value: CSSOption.None,
        label: t.css.none.label,
        hint: t.css.none.hint,
      },
    ],
    initialValue: CSSOption.TailwindCSS,
  });

  if (p.isCancel(cssOption)) {
    p.cancel(t.messages.cancel);
    process.exit(0);
  }

  const builtinUIOptions = [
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
      value: CUSTOM_TEMPLATE_SENTINEL,
      label: t.uiLibrary.custom.label,
      hint: t.uiLibrary.custom.hint,
    },
    {
      value: UILibraryOption.None,
      label: t.uiLibrary.none.label,
    },
  ].map((opt) => {
    const compat = getUICompatibility(opt.value, cssOption as CSSOption, t);
    return {
      ...opt,
      hint: compat.disabled ? compat.reason : opt.hint,
      disabled: compat.disabled,
    };
  });

  const uiOptions = mergeUIOptions(builtinUIOptions, userConfig);

  const ui = await p.group({
    uiLibrary: () =>
      p.select({
        message: t.uiLibrary.message,
        options: uiOptions,
        initialValue: UILibraryOption.None,
      }),
  });

  if (ui.uiLibrary === CUSTOM_TEMPLATE_SENTINEL) {
    const result = await promptAddCustomTemplate(t, "ui")
    if (!result.shouldContinue) {
      p.cancel(t.messages.cancel)
      process.exit(0)
    }
    const {loadConfig} = await import("../../config/loader")
    const updateConfig = await loadConfig()
    return promptUI(t, updateConfig, buildTool)
  }

  let withInspector = false;
  if (buildTool === BuildToolOption.Vite) {
    const result = await p.confirm({
      message: t.withInspector.message,
      initialValue: true,
      active: t.withInspector.active,
      inactive: t.withInspector.inactive,
    });
    if (p.isCancel(result)) {
      p.cancel(t.messages.cancel);
      process.exit(0);
    }
    withInspector = result;
  }

  return {
    cssOption: cssOption as CSSOption,
    uiLibrary: ui.uiLibrary,
    withInspector,
  };
}
