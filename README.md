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
- **Per-element styles**: override the default look of any Markdown element with Tailwind classes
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

# Apply per-element Tailwind styles (inline JSON or a JSON file)
md2email email.md --styles '{"h1":"text-[32px] font-bold","p":"text-slate-600"}'
md2email email.md --styles-file ./styles.json --container-class "px-6 py-8"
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
| `--styles <json>` | Per-element Tailwind styles as a JSON object with string values (e.g. `{"h1":"font-bold"}`) |
| `--styles-file <path>` | Path to a JSON file with per-element Tailwind styles (string values only) |
| `--container-class <classes>` | Tailwind classes applied to the Markdown container element |
| `--help` | Show help |
| `--version` | Show version |

> [!NOTE]
> CLI styles accept Tailwind class strings only. `--styles` and `--styles-file` cannot be used together, and invalid JSON, unknown Markdown elements, or non-string values are rejected with an error. Render-prop styles (functions) are available only through the programmatic API — see [Render-prop styles](#render-prop-styles).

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
| `styles` | `MarkdownStyles` | `{}` | Per-element style overrides — a Tailwind class string (e.g. `{ h1: "text-4xl font-bold" }`) or a render-prop (see [Render-prop styles](#render-prop-styles)) |
| `containerClassName` | `string` | `undefined` | Tailwind classes applied to the Markdown container element |
| `prettyOutput` | `boolean` | `true` | Pretty-print the HTML output |
| `plainText` | `boolean` | `false` | Also generate a plain-text version; the result includes `plainText` alongside `html` |

**Returns:** `Promise<{ html: string; plainText?: string }>`

#### Custom styles

Every Markdown element can be styled with Tailwind classes, and most have a default set. Pass
`styles` to override them per element — your classes are applied after the defaults, so they win
for the same CSS property while the remaining defaults stay in place.

```typescript
import { renderMarkdown } from "md2email";

const { html } = await renderMarkdown({
  markdownContent: "# Hello World\n\nThis is **bold**.",
  styles: {
    h1: "text-[32px] font-bold tracking-tight text-[#0f172a]",
    p: "text-[15px] leading-relaxed text-slate-600",
    a: "text-[#0f172a] underline",
    img: "rounded-none border border-slate-200",
    blockquote: "border-l-[4px] border-slate-300 bg-slate-50 p-4 text-slate-600",
  },
  containerClassName: "px-6 py-8",
});
```

| Key | Element |
| --- | --- |
| `h1` – `h6` | Headings |
| `p` | Paragraphs |
| `a` | Links |
| `ul`, `ol`, `li` | Lists |
| `blockquote` | Block quotes |
| `pre` | Code blocks |
| `code` | Inline code |
| `img` | Images |
| `hr` | Thematic breaks |
| `table`, `thead`, `tbody`, `tr`, `th`, `td` | Tables |
| `strong`, `em`, `del`, `br` | Inline elements |

`MarkdownStyles` and `MarkdownElement` are exported from the package. Defaults can be overridden
but not removed — a class that sets the same CSS property as a default always wins.

#### Render-prop styles

When a class string is not enough, any of the keys above accepts a render-prop instead.
It replaces the default element entirely: the first argument is the rendered content of
that element (`null` for void elements such as `img`, `br` and `hr`), and the second is a
`MarkdownStyleContext` with the data parsed from Markdown.

```typescript
import { renderMarkdown } from "md2email";

const { html } = await renderMarkdown({
  markdownContent: "| Name | Role |",
  styles: {
    td: (content, ctx) => (
      <td className={ctx.column === 0 ? "w-[28%]" : "flex-1"}>
        <div className="truncate max-w-[120px]">{content}</div>
      </td>
    ),
  },
});
```

| Context field | Applies to | Description |
| --- | --- | --- |
| `column`, `row` | `tr`, `th`, `td` | 0-based cell position; `row` counts within `thead`/`tbody` separately |
| `align` | `th`, `td` | Alignment from the Markdown column markers |
| `index` | `li` | 0-based position within the list |
| `href` | `a` | Link destination |
| `src`, `alt` | `img` | Image source and alt text |
| `title` | `a`, `img` | Tooltip text |
| `start` | `ol` | Number the list starts at |
| `defaultClassName` | every element | The default class string of the element |

A render-prop replaces the default rendering completely, so data comes through the context
only: an `a` renderer must set `href` itself (plus `target`/`rel` if it wants the default
external-link behaviour), an `img` renderer must set `src` and `alt`. Use
`ctx.defaultClassName` to keep the default look while changing the structure.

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
marked lexer → React element tree (one element per Markdown node)
      │
      ▼
EmailWrapper (Html → Head → Font → Tailwind → Body → Container)
      │   compiled by @react-email/render
      ▼
Raw HTML string
      │   optionally pretty-printed
      ▼
Email-safe HTML document
```

1. Your Markdown is lexed by [`marked`](https://marked.js.org), and every token is turned into a real React element (`<h1>`, `<p>`, `<a>`, …) that carries the Tailwind classes configured for that element.
2. The tree is wrapped in `EmailWrapper`: a full email shell that embeds the Inter font via `@font-face`, applies Tailwind utility classes compiled to inline styles, and centers the content in a max-580px container.
3. `@react-email/render` serializes the React tree to a raw HTML string.
4. Optionally, the output is pretty-printed with `@react-email/render`'s `pretty` helper.

> [!NOTE]
> Raw HTML written in the Markdown is passed through verbatim. Because it bypasses the React
> tree, Tailwind classes inside raw HTML are not compiled to inline styles — use inline `style`
> attributes there. The raw HTML is never restyled by `styles`, and links inside it are emitted
> without `target="_blank"`.
