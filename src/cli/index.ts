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
  .option("--preview <text>", "Email preview text")
  .option("--lang <code>", "HTML lang attribute (e.g. pl, en, de)")
  .action(async (file, options) => {
    const input = options.input ?? file;
    const pretty = options.pretty ?? true;

    let markdown: string;

    if (input) {
      markdown = readFileSync(input, "utf-8");
    } else if (options.stdin || !process.stdin.isTTY) {
      const chunks: Buffer[] = [];
      for await (const chunk of process.stdin) {
        chunks.push(chunk);
      }
      markdown = Buffer.concat(chunks).toString("utf-8");
    } else {
      console.error("Error: No input provided. Use --help for usage.");
      process.exit(1);
    }

    if (!markdown.trim()) {
      console.warn("Warning: Input is empty. Generated HTML will be empty.");
    }

    const { html } = await renderMarkdown({
      markdownContent: markdown,
      prettyOutput: pretty,
      preview: options.preview,
      lang: options.lang,
    });

    const output = options.json ? JSON.stringify({ html }) : html;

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
