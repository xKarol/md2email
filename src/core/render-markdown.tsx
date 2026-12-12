import { render } from "@react-email/render";
import { renderMarkdownContent, resolveMarkdownStyles } from "~/core/markdown";
import type { MarkdownStyles } from "~/core/styles";
import { EmailWrapper } from "~/core/wrapper";

export type RenderMarkdownOptions = {
  markdownContent: string;
  preview?: string;
  lang?: string;
  styles?: MarkdownStyles;
  containerClassName?: string;
  prettyOutput?: boolean;
  plainText?: boolean;
};

export type RenderMarkdownResult = {
  html: string;
  plainText?: string;
};

export async function renderMarkdown(
  options: RenderMarkdownOptions,
): Promise<RenderMarkdownResult> {
  const {
    markdownContent,
    preview,
    lang,
    styles = {},
    containerClassName,
    prettyOutput = true,
    plainText = false,
  } = options;

  const classNames = resolveMarkdownStyles(styles);
  const content = renderMarkdownContent(markdownContent, classNames);

  const buildEmail = () => (
    <EmailWrapper preview={preview} lang={lang}>
      <div className={containerClassName}>{content}</div>
    </EmailWrapper>
  );

  const html = await render(buildEmail(), {
    plainText: false,
    pretty: prettyOutput,
  });

  if (!plainText) {
    return { html };
  }

  const text = await render(buildEmail(), {
    plainText: true,
    pretty: prettyOutput,
  });

  return { html, plainText: text };
}
