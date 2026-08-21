import { describe, expect, test } from "bun:test";
import { render } from "@react-email/render";
import { EmailWrapper } from "~/core/wrapper";

describe("EmailWrapper", () => {
  test("renders children inside container", async () => {
    const html = await render(
      <EmailWrapper>
        <p>Hello Email</p>
      </EmailWrapper>,
    );
    expect(html).toContain("Hello Email");
    expect(html).toContain("<!DOCTYPE html");
  });

  test("renders preview text if provided", async () => {
    const html = await render(
      <EmailWrapper preview="Sneak peek">
        <p>Content</p>
      </EmailWrapper>,
    );
    expect(html).toContain("Sneak peek");
  });

  test("sets lang attribute on html tag", async () => {
    const html = await render(
      <EmailWrapper lang="fr">
        <p>Bonjour</p>
      </EmailWrapper>,
    );
    expect(html).toContain('lang="fr"');
  });

  test("renders custom head elements", async () => {
    const html = await render(
      <EmailWrapper head={<meta name="custom-meta" content="test-value" />}>
        <p>Content</p>
      </EmailWrapper>,
    );
    expect(html).toContain('name="custom-meta"');
    expect(html).toContain('content="test-value"');
  });
});
