import z from "zod";

const TemplateItemSchema = z.object({
  value: z.string().min(1, "Value cannot be empty"),
  label: z.string().min(1, "Label cannot be empty"),
  hint: z.string().optional(),
  path: z.string().min(1, "Path cannot be empty"),
  icon: z.string().optional(),
  docs: z.string().optional(),
  priority: z.number().optional(),
});

const SettingsSchema = z.object({
  checkUpdates: z.boolean().optional(),
  autoMerge: z
    .object({
      dependencies: z.boolean().optional(),
      scripts: z.boolean().optional(),
      configs: z.boolean().optional(),
    })
    .optional(),
  conflictStrategy: z.enum(["prompt", "overwrite", "cancel"]).optional(),
});

export const ConfigSchema = z.object({
  $schema: z.string().optional(),
  version: z.string(),
  customTemplates: z.object({
    ui: z.array(TemplateItemSchema).default([]),
    httpClient: z.array(TemplateItemSchema).optional(),
    addons: z.array(TemplateItemSchema).optional(),
  }),
  settings: SettingsSchema.optional(),
});

export type UserConfig = z.infer<typeof ConfigSchema>;
export type TemplateItem = z.infer<typeof TemplateItemSchema>;
