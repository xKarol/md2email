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

describe("code blocks", () => {
  test("renders code block with language", () => {
    const html = renderMdast(parseMarkdown("```ts\nconst x = 1;\n```"));
    expect(html).toContain("<pre");
    expect(html).toContain("<code");
    expect(html).toContain('data-language="ts"');
    expect(html).toContain("const x = 1;");
  });

  test("renders code block without language", () => {
    const html = renderMdast(parseMarkdown("```\nplain code\n```"));
    expect(html).toContain("<pre");
    expect(html).toContain("<code");
    expect(html).toContain("plain code");
  });

  test("preserves code content exactly", () => {
    const html = renderMdast(
      parseMarkdown("```js\nfunction foo() {\n  return 42;\n}\n```"),
    );
    expect(html).toContain("function foo()");
    expect(html).toContain("return 42;");
  });
});
