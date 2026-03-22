import type { UserConfig } from "./validator"

export interface SelectOption {
  value: string
  label: string
  hint?: string
}

function customToOptions<T extends {value: string, label: string, hint?: string, icon?: string, priority?: number}>(list: T[]): (SelectOption & {priority: number})[] {
  return list.map(item => ({
    value: item.value,
    label: item.icon ? `${item.icon} ${item.label}` : item.label,
    hint: item.hint,
    priority: item.priority ?? 0
  }))
}

export function mergeUIOptions(builtinOptions: SelectOption[], userConfig: UserConfig): SelectOption[] {
  const customOptions = customToOptions(userConfig.customTemplates.ui ?? [])
  customOptions.sort((a,b) => b.priority - a.priority)

  const noneOption = builtinOptions.find(o => o.value === "none")
  const restBuiltin = builtinOptions.filter(o => o.value !== "none")

  return [
    ...restBuiltin,
    ...customOptions,
    ...(noneOption ? [noneOption] : [])
  ]
}

export function mergeHttpClientOptions(
  builtinOptions: SelectOption[],
  userConfig: UserConfig
): SelectOption[] {
  const customOptions = customToOptions(userConfig.customTemplates.httpClient ?? []);
  customOptions.sort((a, b) => b.priority - a.priority);

  const noneOption = builtinOptions.find((o) => o.value === "none");
  const restBuiltin = builtinOptions.filter((o) => o.value !== "none");

  return [
    ...restBuiltin,
    ...customOptions,
    ...(noneOption ? [noneOption] : []),
  ];
}

export function getCustomAddons(
  userConfig: UserConfig
): SelectOption[] {
  return (userConfig.customTemplates.addons ?? []).map((addon) => ({
    value: addon.value,
    label: addon.icon ? `${addon.icon} ${addon.label}` : addon.label,
    hint: addon.hint,
  }));
}
