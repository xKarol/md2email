#!/usr/bin/env node
import { readFileSync } from "node:fs";
import cac from "cac";
import { renderMarkdown } from "~/core/render-markdown";
import pkg from "../../package.json" with { type: "json" };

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
  .action(async (file, options) => {
    const swallowedFile =
      typeof options.plainText === "string" ? options.plainText : undefined;
    const input = options.input ?? swallowedFile ?? file;
    const pretty = options.pretty ?? true;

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
