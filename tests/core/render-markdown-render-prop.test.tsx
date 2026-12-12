import { describe, expect, test } from "bun:test";
import { renderMarkdown } from "~/core/render-markdown";

describe("renderMarkdown render-prop styles", () => {
  test("styles table cells per column", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "| Name | Short |\n|---|---|\n| Data | Info |",
      styles: {
        td: (content, ctx) => (
          <td className={ctx.column === 0 ? "w-[28%]" : "w-[12%]"}>
            {content}
          </td>
        ),
      },
    });

    expect(html).toContain("width:28%");
    expect(html).toContain("width:12%");
  });

  test("wraps cell content through the renderer", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "| Name |\n|---|\n| custom cell text |",
      prettyOutput: false,
      styles: {
        td: (content, ctx) => (
          <td className={ctx.defaultClassName}>
            <div className="truncate max-w-[120px]">{content}</div>
          </td>
        ),
      },
    });

    expect(html).toContain("text-overflow:ellipsis");
    expect(html).toContain("max-width:120px");
    expect(html).toMatch(
      /<td[^>]*><div style="[^"]*">custom cell text<\/div><\/td>/,
    );
  });

  test("passes link data through the renderer context", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "[Click](https://example.com)",
      styles: {
        a: (content, ctx) => (
          <a
            href={ctx.href}
            target="_blank"
            rel="noopener"
            className="text-[#ff0000]"
          >
            {content}
          </a>
        ),
      },
    });

    expect(html).toContain('href="https://example.com"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain("color:rgb(255,0,0)");
  });

  test("passes image data through the renderer context", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "![alt](https://example.com/img.png)",
      styles: {
        img: (_content, ctx) => (
          <img src={ctx.src} alt={ctx.alt} className={ctx.defaultClassName} />
        ),
      },
    });

    expect(html).toContain('src="https://example.com/img.png"');
    expect(html).toContain('alt="alt"');
    expect(html).toContain("border-radius:10px");
  });

  test("provides list item index", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "- first\n- second",
      styles: {
        li: (content, ctx) => (
          <li className={ctx.index === 1 ? "text-[#ff0000]" : "text-[#00ff00]"}>
            {content}
          </li>
        ),
      },
    });

    expect(html).toContain("color:rgb(255,0,0)");
    expect(html).toContain("color:rgb(0,255,0)");
  });

  test("provides row and column positions for table cells", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "| A | B |\n|---|---|\n| 1 | 2 |",
      styles: {
        td: (content, ctx) => (
          <td data-column={String(ctx.column)} data-row={String(ctx.row)}>
            {content}
          </td>
        ),
        th: (content, ctx) => (
          <th data-column={String(ctx.column)}>{content}</th>
        ),
      },
    });

    expect(html).toContain('data-column="0"');
    expect(html).toContain('data-column="1"');
    expect(html).toContain('data-row="0"');
  });

  test("lets the custom tag differ from the Markdown element", async () => {
    const { html } = await renderMarkdown({
      markdownContent: "#### Heading",
      styles: {
        h4: (content) => (
          <p className="text-[#ff0000] text-[24px]">{content}</p>
        ),
      },
    });

    expect(html).not.toContain("<h4");
    expect(html).toContain("<p");
    expect(html).toContain("font-size:24px");
  });
});
