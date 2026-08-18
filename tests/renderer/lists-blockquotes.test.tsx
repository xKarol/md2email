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

describe("lists", () => {
  test("renders unordered list with li elements", () => {
    const html = renderMd("- Item 1\n- Item 2\n- Item 3");
    expect(html).toContain("<ul");
    expect(html).toContain("<li");
    expect(html).toContain("Item 1");
    expect(html).toContain("Item 2");
  });

  test("renders ordered list with ol", () => {
    const html = renderMd("1. First\n2. Second\n3. Third");
    expect(html).toContain("<ol");
    expect(html).toContain("<li");
    expect(html).toContain("First");
    expect(html).toContain("Third");
  });

  test("renders nested list (unordered inside ordered)", () => {
    const md = "1. Step 1\n   - Sub a\n   - Sub b\n2. Step 2";
    const html = renderMd(md);
    expect(html).toContain("<ol");
    expect(html).toContain("<ul");
    expect(html).toContain("Step 1");
    expect(html).toContain("Sub a");
  });
});

describe("blockquotes", () => {
  test("renders blockquote with left border", () => {
    const html = renderMd("> This is a quote");
    expect(html).toContain("<blockquote");
    expect(html).toContain("border-left");
    expect(html).toContain("This is a quote");
  });

  test("renders multi-line blockquote", () => {
    const html = renderMd("> Line 1\n> Line 2");
    expect(html).toContain("<blockquote");
    expect(html).toContain("Line 1");
    expect(html).toContain("Line 2");
  });

  test("renders nested blockquote", () => {
    const html = renderMd("> Outer\n> > Inner");
    expect(html).toContain("Outer");
    expect(html).toContain("Inner");
  });

  test("renders blockquote with inline formatting", () => {
    const html = renderMd("> **bold** and *italic*");
    expect(html).toContain("blockquote");
    expect(html).toContain("<strong");
    expect(html).toContain("<em");
  });
});
