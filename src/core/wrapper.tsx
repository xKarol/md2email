import {
  Body,
  Container,
  Head,
  Html,
  Preview,
  Tailwind,
} from "@react-email/components";

export type EmailWrapperProps = {
  preview?: string;
  children: React.ReactNode;
};

export const EmailWrapper = ({ preview, children }: EmailWrapperProps) => {
  return (
    <Html>
      <Head />
      {preview ? <Preview>{preview}</Preview> : null}
      <Tailwind>
        <Body className="m-auto bg-white font-sans">
          <Container className="mx-auto w-full max-w-[600px] px-5">
            {children}
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};
