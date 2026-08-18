import { Body, Container, Head, Html, Markdown } from "@react-email/components";
import { pretty, render } from "@react-email/render";

interface MarkdownStyles {
  [key: string]: React.CSSProperties;
}

export interface RenderMarkdownOptions {
  markdownContent: string;
  styles?: MarkdownStyles;
  containerStyles?: React.CSSProperties;
  prettyOutput?: boolean;
}

export interface RenderMarkdownResult {
  html: string;
}

export async function renderMarkdown(
  options: RenderMarkdownOptions,
): Promise<RenderMarkdownResult> {
  const {
    markdownContent,
    styles = {},
    containerStyles = {},
    prettyOutput = true,
  } = options;

  const rawHtml = await render(
    <Html>
      <Head />
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Markdown
            markdownCustomStyles={styles}
            markdownContainerStyles={containerStyles}
          >
            {markdownContent}
          </Markdown>
        </Container>
      </Body>
    </Html>,
  );

  const html = prettyOutput ? await pretty(rawHtml) : rawHtml;
  return { html };
}

const bodyStyle = {
  fontFamily: "sans-serif",
  margin: "0",
  padding: "0",
  backgroundColor: "#ffffff",
};

const containerStyle = {
  maxWidth: "600px",
  margin: "0 auto",
  padding: "20px",
};
