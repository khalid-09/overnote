#!/usr/bin/env node
import { Command } from "commander";
import { version } from "../../package.json";
import { init } from "./commands/init";
import { resetLink } from "./commands/reset-link";

await new Command("overnote")
  .description("Figma-style comments on your live website")
  .version(version)
  .addCommand(init)
  .addCommand(resetLink)
  .parseAsync();
