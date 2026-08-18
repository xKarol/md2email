import { describe, expect, test } from "bun:test";
import { parseMarkdown } from "../../src/markdown/parser";

describe("parseMarkdown", () => {
  test("parses heading", () => {
    const ast = parseMarkdown("# Hello");
    expect(ast.children[0]).toMatchObject({
      type: "heading",
      depth: 1,
      children: [{ type: "text", value: "Hello" }],
    });
  });

  test("parses paragraph", () => {
    const ast = parseMarkdown("Hello world");
    expect(ast.children[0]).toMatchObject({
      type: "paragraph",
      children: [{ type: "text", value: "Hello world" }],
    });
  });

  test("parses bold and italic", () => {
    const ast = parseMarkdown("**bold** and *italic*");
    const para = ast.children[0] as { children: Array<{ type: string }> };
    expect(para.children).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ type: "strong" }),
        expect.objectContaining({ type: "emphasis" }),
      ]),
    );
  });

  test("parses unordered list", () => {
    const ast = parseMarkdown("- a\n- b");
    expect(ast.children[0]).toMatchObject({ type: "list", ordered: false });
  });

  test("parses ordered list with start", () => {
    const ast = parseMarkdown("2. second\n3. third");
    expect(ast.children[0]).toMatchObject({
      type: "list",
      ordered: true,
      start: 2,
    });
  });

  test("parses table with alignment", () => {
    const md =
      "| Left | Center | Right |\n|:-----|:------:|-------:|\n| a | b | c |";
    const ast = parseMarkdown(md);
    expect(ast.children[0]).toMatchObject({ type: "table" });
  });

  test("parses code block with language", () => {
    const ast = parseMarkdown("```ts\nconst x = 1;\n```");
    expect(ast.children[0]).toMatchObject({
      type: "code",
      lang: "ts",
      value: "const x = 1;",
    });
  });

  test("parses task list", () => {
    const ast = parseMarkdown("- [x] done\n- [ ] todo");
    expect(ast.children[0]).toMatchObject({
      type: "list",
      children: expect.arrayContaining([
        expect.objectContaining({
          type: "listItem",
          checked: true,
        }),
      ]),
    });
  });

  test("parses blockquote", () => {
    const ast = parseMarkdown("> quote");
    expect(ast.children[0]).toMatchObject({ type: "blockquote" });
  });

  test("parses horizontal rule", () => {
    const ast = parseMarkdown("---");
    expect(ast.children[0]).toMatchObject({ type: "thematicBreak" });
  });

  test("parses link", () => {
    const ast = parseMarkdown("[text](https://example.com)");
    const para = ast.children[0] as {
      children: Array<{ type: string; url: string }>;
    };
    expect(para.children[0]).toMatchObject({
      type: "link",
      url: "https://example.com",
    });
  });

  test("parses image", () => {
    const ast = parseMarkdown("![alt](https://example.com/img.png)");
    const para = ast.children[0] as {
      children: Array<{ type: string; url: string; alt: string }>;
    };
    expect(para.children[0]).toMatchObject({
      type: "image",
      url: "https://example.com/img.png",
      alt: "alt",
    });
  });

  test("empty input returns empty root", () => {
    const ast = parseMarkdown("");
    expect(ast.children).toHaveLength(0);
  });
});
