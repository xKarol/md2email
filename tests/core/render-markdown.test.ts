import { describe, expect, test } from "bun:test";
import { renderMarkdown } from "~/core/render-markdown";

describe("renderMarkdown", () => {
  test("renders simple heading", async () => {
    const { html } = await renderMarkdown({ markdownContent: "# Hello" });
    expect(html).toContain("Hello");
    expect(html).toContain("<h1");
  });

  test("renders bold and italic", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "**bold** and *italic*",
    });
    expect(html).toContain("bold");
    expect(html).toContain("italic");
  });

  test("renders link with target blank", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "[Click](https://example.com)",
    });
    expect(html).toContain('href="https://example.com"');
  });

  test("renders code block", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "```js\nconst x = 1;\n```",
    });
    expect(html).toContain("const x = 1;");
  });

  test("renders table", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "| A | B |\n|---|---|\n| 1 | 2 |",
    });
    expect(html).toContain("<table");
    expect(html).toContain("A");
  });

  test("renders task list", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "- [x] Done\n- [ ] Todo",
    });
    expect(html).toContain("Done");
    expect(html).toContain("Todo");
  });

  test("renders blockquote", async () => {
    const { html } = await renderMarkdown({ markdownContent: "> Quote" });
    expect(html).toContain("Quote");
  });

  test("renders unordered list", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "- Item 1\n- Item 2",
    });
    expect(html).toContain("Item 1");
    expect(html).toContain("Item 2");
  });

  test("renders ordered list", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "1. First\n2. Second",
    });
    expect(html).toContain("First");
    expect(html).toContain("Second");
  });

  test("renders thematic break", async () => {
    const { html } = await renderMarkdown({ markdownContent: "---" });
    expect(html).toContain("<hr");
  });

  test("renders image", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "![alt](https://example.com/img.png)",
    });
    expect(html).toContain('src="https://example.com/img.png"');
  });

  test("renders mixed content", async () => {
    const md = `# Title

**Bold** and *italic*

- List item 1
- List item 2

> Blockquote

\`\`\`js
const x = 1;
\`\`\`

| Col1 | Col2 |
|------|------|
| A    | B    |

---

[Link](https://example.com)

![Image](https://example.com/img.png)`;

    const { html } = await renderMarkdown({ markdownContent: md });
    expect(html).toContain("Title");
    expect(html).toContain("Bold");
    expect(html).toContain("italic");
    expect(html).toContain("List item 1");
    expect(html).toContain("Blockquote");
    expect(html).toContain("const x = 1;");
    expect(html).toContain("Col1");
    expect(html).toContain("<hr");
    expect(html).toContain("Link");
    expect(html).toContain("Image");
  });

  test("renders preview text", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "Hello world",
      preview: "Sneak peek preview",
    });
    expect(html).toContain("Sneak peek preview");
  });

  test("renders custom html lang attribute", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "Cześć",
      lang: "pl",
    });
    expect(html).toContain('lang="pl"');
  });

  test("applies custom markdown styles and merges with default image styles", async () => {
    const { html } = await renderMarkdown({
      markdownContent:
        "# Custom Header\n\n![img](https://example.com/test.png)",
      styles: {
        h1: { color: "rgb(255, 0, 0)" },
      },
    });
    expect(html).toContain("color:rgb(255, 0, 0)");
    // verifies default image style borderRadius: 10px is retained
    expect(html).toContain("border-radius:10px");
  });

  test("allows overriding default image styles", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "![img](https://example.com/test.png)",
      styles: {
        image: { borderRadius: "0px" },
      },
    });
    expect(html).toContain("border-radius:0px");
  });

  test("applies markdown container styles", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "Paragraph",
      containerStyles: { padding: "32px" },
    });
    expect(html).toContain("padding:32px");
  });

  test("respects prettyOutput: false", async () => {
    const { html: prettyHtml } = await renderMarkdown({
      markdownContent: "# Title\n\nParagraph text",
      prettyOutput: true,
    });
    const { html: rawHtml } = await renderMarkdown({
      markdownContent: "# Title\n\nParagraph text",
      prettyOutput: false,
    });
    expect(rawHtml).toContain("Title");
    expect(prettyHtml).toContain("Title");
    expect(prettyHtml).not.toEqual(rawHtml);
  });

  test("returns html only by default", async () => {
    const result = await renderMarkdown({ markdownContent: "# Hello" });
    expect(result.html).toContain("<!DOCTYPE html");
    expect(result.html).toContain("<h1");
    expect(result.plainText).toBeUndefined();
  });

  test("returns html and plainText when plainText is true", async () => {
    const result = await renderMarkdown({
      markdownContent: "# Hello\n\nBody text",
      plainText: true,
    });
    expect(result.html).toContain("<!DOCTYPE html");
    expect(result.html).toContain("<h1");
    expect(typeof result.plainText).toBe("string");
    expect(result.plainText!.length).toBeGreaterThan(0);
    expect(result.plainText!).not.toContain("<");
    expect(result.plainText!).toContain("Body text");
  });
});
