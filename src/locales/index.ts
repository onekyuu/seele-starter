import { en } from "./en/en";
import { ja } from "./ja/ja";
import { zh } from "./zh/zh";
import type { LocaleConfig } from "./types";

export const locales: Record<string, LocaleConfig> = {
  en,
  zh,
  ja,
};
