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

describe("tables", () => {
  test("renders basic table with header", () => {
    const html = renderMdast(parseMarkdown("| A | B |\n|---|---|\n| 1 | 2 |"));
    expect(html).toContain("<table");
    expect(html).toContain("<thead");
    expect(html).toContain("<th");
    expect(html).toContain("A");
    expect(html).toContain("B");
    expect(html).toContain("<td");
    expect(html).toContain("1");
  });

  test("renders alignment", () => {
    const html = renderMdast(
      parseMarkdown(
        "| Left | Center | Right |\n|:-----|:------:|-------:|\n| a | b | c |",
      ),
    );
    expect(html).toContain("text-align:left");
    expect(html).toContain("text-align:center");
    expect(html).toContain("text-align:right");
  });

  test("renders empty cell with nbsp", () => {
    const html = renderMdast(parseMarkdown("| A | B |\n|---|---|\n|  | 2 |"));
    expect(html).toContain("\u00A0");
  });

  test("renders inline markdown in cells", () => {
    const html = renderMdast(
      parseMarkdown("| **bold** | *italic* |\n|---|---|\n| a | b |"),
    );
    expect(html).toContain("<strong");
    expect(html).toContain("<em");
  });

  test("renders table with link in cell", () => {
    const html = renderMdast(
      parseMarkdown("| Link |\n|------|\n| [click](https://x.com) |"),
    );
    expect(html).toContain('href="https://x.com"');
  });
});
