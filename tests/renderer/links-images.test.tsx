import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { parseMarkdown } from "../../src/markdown/parser";
import { MarkdownEmail } from "../../src/renderer/components/MarkdownEmail";
import { renderAst } from "../../src/renderer/render";

function renderMd(md: string): string {
  return renderToStaticMarkup(
    <MarkdownEmail>{renderAst(parseMarkdown(md))}</MarkdownEmail>,
  );
}

describe("links and images", () => {
  test("renders link with target and rel", () => {
    const html = renderMd("[Click](https://example.com)");
    expect(html).toContain('href="https://example.com"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("Click");
  });
  test("renders image with max-width", () => {
    const html = renderMd("![alt text](https://example.com/img.png)");
    expect(html).toContain('src="https://example.com/img.png"');
    expect(html).toContain('alt="alt text"');
    expect(html).toContain("max-width:100%");
  });
  test("renders image with empty alt", () => {
    const html = renderMd("![](https://example.com/img.png)");
    expect(html).toContain('src="https://example.com/img.png"');
    expect(html).toContain('alt=""');
  });
});
