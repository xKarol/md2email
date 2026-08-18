import { Body, Container, Head, Html } from "@react-email/components";
import type { ReactNode } from "react";

interface MarkdownEmailProps {
  children?: ReactNode;
}

export function MarkdownEmail({ children }: MarkdownEmailProps) {
  return (
    <Html>
      <Head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>{children}</Container>
      </Body>
    </Html>
  );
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
