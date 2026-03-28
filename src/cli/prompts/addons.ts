import * as p from "@clack/prompts";
import type { UserConfig } from "../../config/validator";
import { getCustomAddons } from "../../config/merger";
import { CUSTOM_TEMPLATE_SENTINEL } from "../../constants";
import type { LocaleConfig } from "../../locales/types";
import { AddonOption } from "../../types";
import { promptAddCustomTemplate } from "./addCustomTemplate";

export interface AddonsAnswers {
  selectedAddons: string[];
}

export async function promptAddons(
  t: LocaleConfig,
  userConfig: UserConfig,
): Promise<AddonsAnswers> {
  const customAddons = getCustomAddons(userConfig);

  const addon = await p.multiselect({
    message: "Select custom addons (optional)",
    options: [
      ...customAddons,
      {
        value: CUSTOM_TEMPLATE_SENTINEL,
        label: t.addons.custom.label,
        hint: t.addons.custom.hint,
      },
      {
        value: AddonOption.None,
        label: t.addons.none.label,
        hint: t.addons.none.hint,
      },
    ],
    required: false,
  });

  if (p.isCancel(addon)) {
    p.cancel("Operation cancelled");
    process.exit(0);
  }

  const selected = addon as string[];
  const hasCustom = selected.includes(CUSTOM_TEMPLATE_SENTINEL);
  const normalAddons = selected.filter((v) => v !== CUSTOM_TEMPLATE_SENTINEL);
  if (hasCustom) {
    const addResult = await promptAddCustomTemplate(t, "addons");
    if (!addResult.shouldContinue) {
      p.cancel(t.messages.cancel);
      process.exit(0);
    }

    const { loadConfig } = await import("../../config/loader");
    const updatedConfig = await loadConfig();

    return promptAddons(t, updatedConfig);
  }

  return { selectedAddons: normalAddons };
}
