#!/usr/bin/env node
import { readFileSync } from "node:fs";
import cac from "cac";
import { renderMarkdown } from "~/core/render-markdown";
import { defaultMarkdownStyles, type MarkdownStyles } from "~/core/styles";
import pkg from "../../package.json" with { type: "json" };

function fail(message: string): never {
  console.error(`Error: ${message}`);
  process.exit(1);
}

function parseStyles(
  raw: string,
  source: "--styles" | "--styles-file",
): MarkdownStyles {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    fail(`Invalid JSON in ${source}.`);
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    fail(`Styles in ${source} must be a JSON object.`);
  }

  const validElements = new Set(Object.keys(defaultMarkdownStyles));
  const styles: Record<string, string> = {};

  for (const [element, value] of Object.entries(
    parsed as Record<string, unknown>,
  )) {
    if (!validElements.has(element)) {
      fail(`Unknown Markdown element "${element}" in ${source}.`);
    }
    if (typeof value !== "string") {
      fail(
        `Style for "${element}" in ${source} must be a string of Tailwind classes.`,
      );
    }
    styles[element] = value;
  }

  return styles;
}

function readStylesFile(path: string): string {
  try {
    return readFileSync(path, "utf-8");
  } catch {
    fail(`Cannot read styles file "${path}".`);
  }
}

const cli = cac("md2email");

cli
  .command("[file]", "Convert Markdown to email-safe HTML")
  .option("-i, --input <path>", "Input file path")
  .option("-o, --output <path>", "Output file path (default: stdout)")
  .option("--stdin", "Read from stdin")
  .option("--no-pretty", "Disable HTML formatting")
  .option("--json", "Output as JSON")
  .option("--plain-text", "Include plain text in JSON output (requires --json)")
  .option("--preview <text>", "Email preview text")
  .option("--lang <code>", "HTML lang attribute (e.g. pl, en, de)")
  .option(
    "--styles <json>",
    'Per-element Tailwind styles as a JSON object with string values (e.g. \'{"h1":"font-bold"}\')',
  )
  .option(
    "--styles-file <path>",
    "Path to a JSON file with per-element Tailwind styles (string values only)",
  )
  .option(
    "--container-class <classes>",
    "Tailwind classes applied to the Markdown container element",
  )
  .action(async (file, options) => {
    const swallowedFile =
      typeof options.plainText === "string" ? options.plainText : undefined;
    const input = options.input ?? swallowedFile ?? file;
    const pretty = options.pretty ?? true;

    if (options.styles !== undefined && options.stylesFile !== undefined) {
      fail("--styles and --styles-file cannot be used together.");
    }

    let styles: MarkdownStyles | undefined;
    if (options.styles !== undefined) {
      if (typeof options.styles !== "string") {
        fail(
          `--styles requires a JSON value, e.g. --styles '{"h1":"font-bold"}'.`,
        );
      }
      styles = parseStyles(options.styles, "--styles");
    } else if (options.stylesFile !== undefined) {
      if (typeof options.stylesFile !== "string") {
        fail("--styles-file requires a path value.");
      }
      styles = parseStyles(readStylesFile(options.stylesFile), "--styles-file");
    }

    let containerClassName: string | undefined;
    if (options.containerClass !== undefined) {
      if (typeof options.containerClass !== "string") {
        fail("--container-class requires a value.");
      }
      containerClassName = options.containerClass;
    }

    let markdown: string;

    if (input) {
      markdown = readFileSync(input, "utf-8");
    } else if (options.stdin || process.stdin.isTTY === false) {
      const chunks: Buffer[] = [];
      for await (const chunk of process.stdin) {
        chunks.push(chunk);
      }
      markdown = Buffer.concat(chunks).toString("utf-8");
    } else {
      cli.outputHelp();
      process.exit(0);
    }

    if (!markdown.trim()) {
      console.warn("Warning: Input is empty. Generated HTML will be empty.");
    }

    if (options.plainText && !options.json) {
      console.warn("Warning: --plain-text requires --json. Ignoring.");
    }

    const { html, plainText } = await renderMarkdown({
      markdownContent: markdown,
      prettyOutput: pretty,
      preview: options.preview,
      lang: options.lang,
      styles,
      containerClassName,
      plainText: Boolean(options.plainText && options.json),
    });

    const payload: Record<string, string> = { html };
    if (plainText !== undefined) {
      payload.plainText = plainText;
    }

    const output = options.json ? JSON.stringify(payload) : html;

    if (options.output) {
      const { writeFileSync } = await import("node:fs");
      writeFileSync(options.output, output, "utf-8");
    } else {
      process.stdout.write(output);
    }
  });

cli.help();
cli.version(pkg.version);

cli.parse();
