#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { formatMissing, MissingEnvError, renderTemplate } from "./render.ts";

interface CliOptions {
  file: string;
  strict: boolean;
  help: boolean;
}

function usage(): string {
  return [
    "Usage: yamlgen <file|-> [--strict]",
    "",
    "Render ${VAR} placeholders from environment variables.",
    "Use ${VAR:-default} for an optional fallback.",
    "",
  ].join("\n");
}

function parseArgs(argv: string[]): CliOptions {
  let file = "";
  let strict = false;
  let help = false;
  for (const arg of argv) {
    if (arg === "--strict") {
      strict = true;
    } else if (arg === "--help" || arg === "-h") {
      help = true;
    } else if (arg.startsWith("--")) {
      throw new Error(`unknown option: ${arg}`);
    } else if (file === "") {
      file = arg;
    } else {
      throw new Error(`unexpected argument: ${arg}`);
    }
  }
  return { file, strict, help };
}

function readSource(file: string): string {
  if (file === "-") {
    return readFileSync(0, "utf8");
  }
  return readFileSync(file, "utf8");
}

export function main(argv: string[] = process.argv.slice(2)): number {
  try {
    const options = parseArgs(argv);
    if (options.help) {
      process.stdout.write(usage());
      return 0;
    }
    if (options.file === "") {
      process.stderr.write(usage());
      return 2;
    }
    const source = readSource(options.file);
    const result = renderTemplate(source, { strict: options.strict });
    process.stdout.write(result.output);
    if (result.missing.length > 0) {
      process.stderr.write(formatMissing(result.missing) + "\n");
    }
    return 0;
  } catch (error) {
    if (error instanceof MissingEnvError) {
      process.stderr.write(formatMissing(error.keys) + "\n");
      return 1;
    }
    if (error instanceof Error) {
      process.stderr.write(`${error.message}\n`);
      return 2;
    }
    process.stderr.write("unknown error\n");
    return 2;
  }
}

const invokedPath = process.argv[1];
if (invokedPath !== undefined && import.meta.url === `file://${invokedPath}`) {
  process.exitCode = main();
}
