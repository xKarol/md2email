import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { parseMarkdown } from "../../src/markdown/parser";
import { MarkdownEmail } from "../../src/renderer/components/MarkdownEmail";
import { renderAst } from "../../src/renderer/render";

function renderMdast(mdast: import("mdast").Root): string {
  return renderToStaticMarkup(
    <MarkdownEmail>{renderAst(mdast)}</MarkdownEmail>,
  );
}

describe("headings", () => {
  test("renders h1", () => {
    const html = renderMdast(parseMarkdown("# Hello"));
    expect(html).toContain("<h1");
    expect(html).toContain("Hello");
  });

  test("renders h3", () => {
    const html = renderMdast(parseMarkdown("### Third"));
    expect(html).toContain("<h3");
    expect(html).toContain("Third");
  });

  test("renders all heading levels", () => {
    for (let i = 1; i <= 6; i++) {
      const prefix = "#".repeat(i);
      const html = renderMdast(parseMarkdown(`${prefix} Level ${i}`));
      expect(html).toContain(`<h${i}`);
    }
  });
});
