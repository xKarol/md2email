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

describe("task lists", () => {
  test("renders checked task as ☑", () => {
    const html = renderMd("- [x] Done");
    expect(html).toContain("☑");
    expect(html).toContain("Done");
  });

  test("renders unchecked task as ☐", () => {
    const html = renderMd("- [ ] Todo");
    expect(html).toContain("☐");
    expect(html).toContain("Todo");
  });

  test("renders mixed task list", () => {
    const html = renderMd("- [x] Done\n- [ ] Todo");
    expect(html).toContain("☑");
    expect(html).toContain("☐");
  });

  test("does not use input checkbox", () => {
    const html = renderMd("- [x] Done");
    expect(html).not.toContain("<input");
    expect(html).not.toContain('type="checkbox"');
  });
});
