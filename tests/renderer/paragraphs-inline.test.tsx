import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { parseMarkdown } from "../../src/markdown/parser";
import { MarkdownEmail } from "../../src/renderer/components/MarkdownEmail";
import { renderAst } from "../../src/renderer/render";

function renderMd(html: string): string {
  return renderToStaticMarkup(
    <MarkdownEmail>{renderAst(parseMarkdown(html))}</MarkdownEmail>,
  );
}

describe("paragraphs and inline", () => {
  test("renders paragraph", () => {
    const html = renderMd("Hello world");
    expect(html).toContain("Hello world");
    expect(html).toContain("<p");
  });
  test("renders bold", () => {
    const html = renderMd("**bold**");
    expect(html).toContain("<strong");
    expect(html).toContain("bold");
  });
  test("renders italic", () => {
    const html = renderMd("*italic*");
    expect(html).toContain("<em");
    expect(html).toContain("italic");
  });
  test("renders strikethrough", () => {
    const html = renderMd("~~deleted~~");
    expect(html).toContain("<del");
    expect(html).toContain("deleted");
  });
  test("renders inline code", () => {
    const html = renderMd("`code`");
    expect(html).toContain("<code");
    expect(html).toContain("code");
  });
  test("renders hard line break", () => {
    const html = renderMd("line1  \nline2");
    expect(html).toContain("<br");
  });
  test("renders thematic break", () => {
    const html = renderMd("---");
    expect(html).toContain("<hr");
  });
});
