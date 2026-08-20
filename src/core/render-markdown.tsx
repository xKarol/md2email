import { Markdown } from "@react-email/components";
import { pretty, render } from "@react-email/render";
import { EmailWrapper } from "~/core/wrapper";

type MarkdownStyles = {
  [key: string]: React.CSSProperties;
};

export type RenderMarkdownOptions = {
  markdownContent: string;
  preview?: string;
  lang?: string;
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
    lang,
    styles = {},
    containerStyles = {},
    prettyOutput = true,
  } = options;

  const mergedStyles: MarkdownStyles = {
    image: {
      display: "block",
      width: "100%",
      height: "auto",
      objectFit: "contain",
      borderRadius: "10px",
    },
    ...styles,
  };

  const rawHtml = await render(
    <EmailWrapper preview={preview} lang={lang}>
      <Markdown
        markdownCustomStyles={mergedStyles}
        markdownContainerStyles={containerStyles}
      >
        {markdownContent}
      </Markdown>
    </EmailWrapper>,
  );

  const html = prettyOutput ? await pretty(rawHtml) : rawHtml;
  return { html };
}
