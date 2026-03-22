import { locales } from "./locales";
import type { LocaleConfig } from "./locales/types";

let current: LocaleConfig = locales["en"];

export function setLocale(lang: string): void {
  current = locales[lang] ?? locales["en"];
}

export function getLocale(): LocaleConfig {
  return current;
}
