import * as p from "@clack/prompts";
import type { UserConfig } from "../../config/validator";
import { getCustomAddons } from "../../config/merger";

export interface AddonsAnswers {
  selectedAddons: string[];
}

export async function promptAddons(userConfig: UserConfig): Promise<AddonsAnswers> {
  const customAddons = getCustomAddons(userConfig);

  if (customAddons.length === 0) {
    return { selectedAddons: [] };
  }

  const addonResult = await p.multiselect({
    message: "Select custom addons (optional)",
    options: customAddons,
    required: false,
  });

  if (p.isCancel(addonResult)) {
    p.cancel("Operation cancelled");
    process.exit(0);
  }

  return { selectedAddons: addonResult as string[] };
}
