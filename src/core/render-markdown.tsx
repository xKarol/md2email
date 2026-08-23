import { Markdown } from "@react-email/components";
import { render } from "@react-email/render";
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
    containerStyles = {},
    prettyOutput = true,
    plainText = false,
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

  const buildEmail = () => (
    <EmailWrapper preview={preview} lang={lang}>
      <Markdown
        markdownCustomStyles={mergedStyles}
        markdownContainerStyles={containerStyles}
      >
        {markdownContent}
      </Markdown>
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
