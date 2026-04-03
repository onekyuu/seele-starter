#!/usr/bin/env node
import { init } from "./cli/init";
import {
  cacheClean,
  templateAdd,
  templateList,
  templateRemove,
  templateUpdate,
} from "./commands/template";
import { getLocale } from "./locale";
import * as p from "@clack/prompts";

async function main(): Promise<void> {
  const t = getLocale();
  const [, , command, subcommand, ...rest] = process.argv;

  if (command === "template") {
    switch (subcommand) {
      case "list":
        await templateList();
        break;
      case "add":
        await templateAdd();
        break;
      case "update":
        await templateUpdate(rest[0]);
        break;
      case "remove":
        if (!rest[0]) {
          p.log.error(t.cli.template.removeNameRequired);
          process.exit(1);
        }
        await templateRemove(rest[0]);
        break;
      default:
        p.log.error(t.cli.template.unknownSubcommand(subcommand ?? ""));
        p.log.info(t.cli.template.availableCommands);
        process.exit(1);
    }
    return;
  }

  if (command === "cache") {
    switch (subcommand) {
      case "clean":
        await cacheClean();
        break;
      default:
        p.log.error(t.cli.cache.unknownSubcommand(subcommand ?? ""));
        p.log.info(t.cli.cache.availableCommands);
        process.exit(1);
    }
    return;
  }

  await init();
}

main().catch(console.error);
