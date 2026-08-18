import { readFileSync } from "node:fs";
import { renderMarkdown } from "../core/render-markdown";
import { parseArgs } from "./args";

const VERSION = "0.1.0";

const HELP = `
md2email — convert Markdown to email-safe HTML

Usage:
  md2email [options] [file]
  cat file.md | md2email --stdin [options]

Options:
  -i, --input      Input file path
  -o, --output     Output file path (default: stdout)
  --stdin          Read from stdin (default when no file)
  --no-pretty      Disable HTML formatting
  -h, --help       Show this help
  -v, --version    Show version

Examples:
  md2email email.md
  md2email --input=email.md --output=output.html
  cat email.md | md2email --stdin
`;

async function main() {
  const args = parseArgs(process.argv);

  if (args.help) {
    console.log(HELP);
    process.exit(0);
  }

  if (args.version) {
    console.log(VERSION);
    process.exit(0);
  }

  let markdown: string;

  if (args.input) {
    markdown = readFileSync(args.input, "utf-8");
  } else if (args.stdin) {
    if (process.stdin.isTTY) {
      console.error("Error: No input provided. Use --help for usage.");
      process.exit(1);
    }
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
    console.error("Error: Empty input.");
    process.exit(1);
  }

  const { html } = await renderMarkdown({
    markdownContent: markdown,
    prettyOutput: args.pretty,
  });

  if (args.output) {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(args.output, html, "utf-8");
  } else {
    process.stdout.write(html);
  }
}

main().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
