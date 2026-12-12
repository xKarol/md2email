import { describe, expect, test } from "bun:test";
import { marked } from "marked";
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

  test("applies default element styles", async () => {
    const { html } = await renderMarkdown({
      markdownContent:
        "# Custom Header\n\n![img](https://example.com/test.png)",
    });
    expect(html).toContain("font-size:40px");
    expect(html).toContain("border-radius:10px");
  });

  test("applies custom tailwind classes", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "# Custom Header",
      styles: {
        h1: "text-[#ff0000]",
      },
    });
    expect(html).toContain("color:rgb(255,0,0)");
  });

  test("custom classes override defaults for the same property", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "![img](https://example.com/test.png)",
      styles: {
        img: "rounded-none",
      },
    });
    expect(html).toContain("border-radius:0");
    expect(html).not.toContain("border-radius:10px");
  });

  test("custom classes keep non conflicting defaults", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "![img](https://example.com/test.png)",
      styles: {
        img: "rounded-none",
      },
    });
    expect(html).toContain("display:block");
    expect(html).toContain("width:100%");
  });

  test("keeps defaults of elements that are not overridden", async () => {
    const { html } = await renderMarkdown({
      markdownContent:
        "# Custom Header\n\n![img](https://example.com/test.png)",
      styles: {
        h1: "text-[#ff0000]",
      },
    });
    expect(html).toContain("color:rgb(255,0,0)");
    expect(html).toContain("border-radius:10px");
  });

  test("scopes the code override to inline code", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "a `inline` b\n\n```\nblock\n```",
      styles: {
        code: "text-[#ff0000]",
      },
    });
    expect(html).toContain("color:rgb(255,0,0)");
    expect(html).toMatch(/<pre[^>]*><code>/);
  });

  test("renders code blocks with the default pre styles", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "```\nblock\n```",
      prettyOutput: false,
    });
    const pre = html.match(/<pre style="[^"]*"><code>/)?.[0];
    expect(pre).toContain("font-family:ui-monospace");
    expect(pre).toContain("color:rgb(33,37,41)");
    expect(pre).toContain("overflow-wrap:break-word");
  });

  test("draws only the left border of a blockquote", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "> Quote",
      prettyOutput: false,
    });
    const style = html.match(/<blockquote style="([^"]*)"/)?.[1] ?? "";
    expect(style).toContain("border-left-width:10px");
    expect(style).toContain("border-left-style:solid");
    expect(style).toContain("border-left-color:rgb(204,204,204)");
    expect(style).not.toMatch(/(^|;)\s*border-(style|width|color):/);
  });

  test("renders headings without a line height", async () => {
    const { html } = await renderMarkdown({
      markdownContent:
        "# h1\n\n## h2\n\n### h3\n\n#### h4\n\n##### h5\n\n###### h6",
      prettyOutput: false,
    });
    const headings = html.match(/<h[1-6] style="[^"]*">/g) ?? [];
    const sizes = ["40px", "32px", "28px", "24px", "20px", "16px"];

    expect(headings).toHaveLength(sizes.length);

    sizes.forEach((size, index) => {
      expect(headings[index]).toContain(`font-size:${size}`);
      expect(headings[index]).not.toContain("line-height");
    });
  });

  test("underlines links with the text-decoration shorthand", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "[Link](https://example.com)",
      prettyOutput: false,
    });
    const anchor = html.match(/<a [^>]*>/)?.[0] ?? "";
    expect(anchor).toContain("text-decoration:underline");
  });

  test("does not wrap tight list items in a paragraph", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "- first\n- second",
      prettyOutput: false,
    });
    expect(html).toContain("<ul><li>first</li><li>second</li></ul>");
  });

  test("renders nested lists without a paragraph wrapper", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "- first\n  - nested",
      prettyOutput: false,
    });
    expect(html).toContain("<ul><li>first<ul><li>nested</li></ul></li></ul>");
  });

  test("renders a task list with a checkbox", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "- [x] Done\n- [ ] Todo",
      prettyOutput: false,
    });
    const markup = html.replace(/<!--.*?-->/g, "");
    expect(markup).toMatch(/<input[^>]*checked=""[^>]*\/> Done/);
    expect(markup).toMatch(/<input[^>]*\/> Todo/);
  });

  test("renders the checkbox of a loose task item inside the paragraph", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "- [x] Done\n\n- [ ] Todo",
      prettyOutput: false,
    });
    const markup = html.replace(/<!--.*?-->/g, "");
    expect(markup).toContain(
      '<li><p><input type="checkbox" disabled="" readOnly="" checked=""/> Done</p></li>',
    );
  });

  test("passes a raw html block through", async () => {
    const { html } = await renderMarkdown({
      markdownContent: '<div class="custom">block</div>',
      prettyOutput: false,
    });
    expect(html).toContain('<div class="custom">block</div>');
  });

  test("escapes html in text", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "a & b < c",
      prettyOutput: false,
    });
    expect(html).toContain("<p>a &amp; b &lt; c</p>");
  });

  test("keeps html entity references intact", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "AT&amp;T &copy; &#169;",
      prettyOutput: false,
    });
    expect(html).toContain("AT&amp;T &copy; &#169;");
    expect(html).not.toContain("&amp;amp;");
  });

  test("applies an override to an element that has no default", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "- item",
      prettyOutput: false,
      styles: {
        li: "list-disc",
      },
    });
    expect(html).toContain('<li style="list-style-type:disc">');
  });

  test("ignores the global marked configuration", async () => {
    marked.setOptions({ gfm: false });

    try {
      const { html } = await renderMarkdown({ markdownContent: "~~struck~~" });
      expect(html).toContain("<del>struck</del>");
    } finally {
      marked.setOptions({ gfm: true });
    }
  });

  test("separates the paragraphs of a loose list item", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "- first\n\n  second",
      prettyOutput: false,
    });
    expect(html).toContain("<li><p>first</p><p>second</p></li>");
  });

  test("keeps a task marker that belongs to the item text", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "- [x] [x] literal",
      prettyOutput: false,
    });
    expect(html).toContain("[x] literal");
  });

  test("renders inline raw html verbatim", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "text <b>bold</b> more",
      prettyOutput: false,
    });
    expect(html).toContain("<b>bold</b>");
  });

  test("keeps nested raw html tags intact", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "text <pre>raw & <b>x</b></pre> more",
      prettyOutput: false,
    });
    expect(html).toContain("<pre>raw & <b>x</b></pre>");
  });

  test("keeps the styles of the elements next to inline raw html", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "**bold** and <b>raw</b> end",
      prettyOutput: false,
      styles: {
        strong: "text-[#ff0000]",
      },
    });
    expect(html).toMatch(
      /<strong style="[^"]*color:rgb\(255,0,0\)[^"]*">bold<\/strong>/,
    );
    expect(html).toContain("<b>raw</b>");
  });

  test("keeps the styles of the elements between two raw html spans", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "<b>one</b> and **bold** and <i>two</i>",
      prettyOutput: false,
      styles: {
        strong: "text-[#ff0000]",
      },
    });
    expect(html).toMatch(
      /<strong style="[^"]*color:rgb\(255,0,0\)[^"]*">bold<\/strong>/,
    );
    expect(html).toContain("<b>one</b>");
    expect(html).toContain("<i>two</i>");
  });

  test("applies markdown container class", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "Paragraph",
      containerClassName: "p-8",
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
