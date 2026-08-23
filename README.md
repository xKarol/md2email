# md2email

[![npm version](https://shieldcn.dev/npm/md2email.svg?variant=branded&size=xs)](https://www.npmjs.com/package/md2email)
[![CI](https://shieldcn.dev/github/xkarol/md2email/ci.svg?variant=secondary&size=xs)](https://github.com/xkarol/md2email/actions)
[![License: MIT](https://shieldcn.dev/github/xkarol/md2email/license.svg?size=xs)](./LICENSE)

**Convert Markdown into email-safe HTML**: powered by [React Email](https://react.email).

`md2email` takes any Markdown file and renders it into a fully self-contained, email-client-compatible HTML document. It handles the hard parts: inlined fonts, responsive layout, Tailwind CSS utilities compiled to inline styles, and a clean structure that survives Outlook, Gmail, and every major client in between.

---

## Features

- **Full Markdown support**: headings, bold/italic, links, images, tables, code blocks, task lists, blockquotes, horizontal rules, and more
- **Email-safe HTML output**: built on React Email's battle-tested component set
- **Inter font**: automatically embedded via `@font-face` with Helvetica/Arial fallbacks
- **Responsive container**: centered, max-580px layout that adapts to any screen
- **Preview text**: set the snippet shown in inbox previews with a single flag
- **Programmatic API**: import `renderMarkdown` directly in your Node.js or Bun project
- **CLI included**: read from a file, stdin, or pipe; write to stdout or a file
- **Pretty or compact output**: toggle formatted HTML for readability or minimal bytes
- **JSON output mode**: machine-friendly `{ html }` envelope for pipeline integration
- **Plain-text alternative**: opt into a plain-text version alongside the HTML

## Getting Started

### Prerequisites

- Node.js ≥ 20 or [Bun](https://bun.sh)
- React 18 or 19 (peer dependency, required for the programmatic API)

### Installation

```bash
# npm
npm install md2email

# pnpm
pnpm add md2email

# yarn
yarn add md2email

# bun
bun add md2email
```

For CLI-only use, install globally:

```bash
npm install -g md2email
```

## Usage

### CLI

```bash
# Convert a Markdown file (output to stdout)
md2email email.md

# Write to a file
md2email email.md -o email.html

# Read from stdin
echo "# Hello" | md2email --stdin

# Add an inbox preview snippet
md2email email.md --preview "Read the latest updates inside"

# Set the HTML lang attribute
md2email email.md --lang en

# Output compact HTML (no pretty-printing)
md2email email.md --no-pretty

# Output as JSON { html: "..." }
md2email email.md --json

# Output as JSON with both HTML and plain text
md2email email.md --json --plain-text
```

#### All CLI options

| Option | Description |
| --- | --- |
| `[file]` | Positional path to the input Markdown file |
| `-i, --input <path>` | Alternative way to specify the input file |
| `-o, --output <path>` | Write HTML to a file instead of stdout |
| `--stdin` | Read Markdown from stdin |
| `--no-pretty` | Disable HTML formatting (produces compact output) |
| `--json` | Wrap output in a `{ html }` JSON object |
| `--plain-text` | Include plain text in JSON output (requires `--json`) |
| `--preview <text>` | Email preview / preheader text |
| `--lang <code>` | `lang` attribute on the `<html>` tag (e.g. `en`, `pl`) |
| `--help` | Show help |
| `--version` | Show version |

### Programmatic API

```typescript
import { renderMarkdown } from "md2email";

const { html, plainText } = await renderMarkdown({
  markdownContent: "# Hello World\n\nThis is **bold**.",
  preview: "Read the latest updates",
  lang: "en",
  plainText: true,
});

console.log(html); // Full, email-safe HTML document
console.log(plainText); // Plain-text version (only present with plainText: true)
```

#### `renderMarkdown(options)`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `markdownContent` | `string` | `undefined` | Markdown source to render |
| `preview` | `string` | `undefined` | Email preview / preheader text |
| `lang` | `string` | `undefined` | `lang` attribute on the `<html>` element |
| `styles` | `MarkdownStyles` | `{}` | Per-element style overrides (e.g. `{ image: { borderRadius: 0 } }`) |
| `containerStyles` | `React.CSSProperties` | `{}` | Styles applied to the Markdown container element |
| `prettyOutput` | `boolean` | `true` | Pretty-print the HTML output |
| `plainText` | `boolean` | `false` | Also generate a plain-text version; the result includes `plainText` alongside `html` |

**Returns:** `Promise<{ html: string; plainText?: string }>`

## Examples

The [`examples/`](./examples) directory contains ready-to-use Markdown files you can try immediately:

```bash
# Simple email with headings, lists, a table, and a code block
md2email examples/email.md

# Multi-section product newsletter with images
md2email examples/newsletter.md
```

## Development

```bash
# Install dependencies
bun install

# Run CLI from source
bun run md2email examples/email.md

# Start the dev server (live preview)
bun run dev

# Type check
bun run typecheck

# Lint & format
bun run check

# Run tests
bun test

# Build for distribution
bun run build
```

> [!NOTE]
> The project uses [Biome](https://biomejs.dev) for linting and formatting, and [Lefthook](https://github.com/evilmartians/lefthook) for Git hooks. Both are set up automatically when you run `bun install`.

## How It Works

```text
Markdown string
      │
      ▼
@react-email/components <Markdown>
      │   renders to React element tree
      ▼
EmailWrapper (Html → Head → Font → Tailwind → Body → Container)
      │   compiled by @react-email/render
      ▼
Raw HTML string
      │   optionally pretty-printed
      ▼
Email-safe HTML document
```

1. Your Markdown is fed into React Email's `<Markdown>` component, which converts it to an email-safe React element tree.
2. The tree is wrapped in `EmailWrapper`: a full email shell that embeds the Inter font via `@font-face`, applies Tailwind utility classes compiled to inline styles, and centers the content in a max-580px container.
3. `@react-email/render` serializes the React tree to a raw HTML string.
4. Optionally, the output is pretty-printed with `@react-email/render`'s `pretty` helper.
