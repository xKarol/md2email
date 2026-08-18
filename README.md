# md2email

Convert Markdown to email-safe HTML using React Email.

## Features

- Email-safe HTML output using React Email's `<Markdown>` component
- Supports all standard Markdown elements (headings, bold, italic, links, images, code blocks, tables, task lists, blockquotes, lists)
- Works with stdin and file input
- Pretty or minified output
- Tested across popular email clients (Gmail, Apple Mail, Outlook, Yahoo)

## Installation

```bash
bun install md2email
```

Or install globally:

```bash
bun install -g md2email
```

## Usage

### From file

```bash
md2email email.md
```

### From stdin

```bash
cat email.md | md2email --stdin
```

### With file output

```bash
md2email -o output.html email.md
```

### Options

| Flag | Description |
|------|-------------|
| `-h`, `--help` | Show help |
| `-v`, `--version` | Show version |
| `-o`, `--output` | Output file path (default: stdout) |
| `--no-pretty` | Disable HTML formatting |
| `--stdin` | Read from stdin (default when no file) |

### Examples

```bash
# Convert and save
md2email -o newsletter.html newsletter.md

# Pipe from another command
cat README.md | md2email --stdin -o docs.html

# Preview in terminal
md2email email.md | less
```

## API

```typescript
import { renderMarkdown } from "md2email";

const html = await renderMarkdown({
  markdownContent: "# Hello\n\nWorld",
  prettyOutput: true,
});
```

### `renderMarkdown(options)`

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `markdownContent` | `string` | required | Markdown string to convert |
| `prettyOutput` | `boolean` | `true` | Format HTML output |
| `styles` | `object` | `{}` | Custom styles for Markdown elements |
| `containerStyles` | `object` | `{}` | Styles for the container div |

### Custom styles

```typescript
const html = await renderMarkdown({
  markdownContent: "# Hello",
  styles: {
    h1: { color: "red", fontSize: "32px" },
    h2: { color: "blue" },
    codeInline: { background: "#f4f4f4", padding: "2px 4px" },
  },
  containerStyles: {
    padding: "20px",
    maxWidth: "600px",
  },
});
```

## Supported Markdown Elements

- Headings (h1-h6)
- **Bold**, *italic*, ~~strikethrough~~
- `Inline code` and fenced code blocks
- Links and images
- Tables with alignment
- Ordered and unordered lists
- Task lists (- [x] done, - [ ] todo)
- Blockquotes
- Horizontal rules
- Hard line breaks

## Development

```bash
# Install dependencies
bun install

# Run tests
bun test

# Lint
bun run check

# Typecheck
bun run typecheck
```

## License

MIT
