import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MarkdownEmail } from "../../src/renderer/components/MarkdownEmail";

describe("MarkdownEmail", () => {
  test("renders full email wrapper with head meta tags", () => {
    const html = renderToStaticMarkup(
      <MarkdownEmail>
        <p>test</p>
      </MarkdownEmail>,
    );
    expect(html).toContain("<html");
    expect(html).toContain("<head>");
    expect(html).toContain("<meta");
    expect(html).toContain("charset");
    expect(html).toContain("<body");
    expect(html).toContain("test");
  });

  test("renders empty content as valid wrapper", () => {
    const html = renderToStaticMarkup(<MarkdownEmail />);
    expect(html).toContain("<html");
    expect(html).toContain("<body");
  });
});
