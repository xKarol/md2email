import { Markdown } from "@react-email/components";
import { pretty, render } from "@react-email/render";
import { EmailWrapper } from "~/core/wrapper";

type MarkdownStyles = {
  [key: string]: React.CSSProperties;
};

export type RenderMarkdownOptions = {
  markdownContent: string;
  preview?: string;
  styles?: MarkdownStyles;
  containerStyles?: React.CSSProperties;
  prettyOutput?: boolean;
};

export type RenderMarkdownResult = {
  html: string;
};

export async function renderMarkdown(
  options: RenderMarkdownOptions,
): Promise<RenderMarkdownResult> {
  const {
    markdownContent,
    preview,
    styles = {},
    containerStyles = {},
    prettyOutput = true,
  } = options;

  const rawHtml = await render(
    <EmailWrapper preview={preview}>
      <Markdown
        markdownCustomStyles={styles}
        markdownContainerStyles={containerStyles}
      >
        {markdownContent}
      </Markdown>
    </EmailWrapper>,
  );

  const html = prettyOutput ? await pretty(rawHtml) : rawHtml;
  return { html };
}
