import {
  Body,
  Container,
  Font,
  Head,
  Html,
  Preview,
  pixelBasedPreset,
  Tailwind,
} from "@react-email/components";

export type EmailWrapperProps = {
  preview?: string;
  head?: React.ReactNode;
  lang?: string;
  children: React.ReactNode;
};

export const EmailWrapper = ({
  preview,
  head,
  lang,
  children,
}: EmailWrapperProps) => {
  return (
    <Html lang={lang}>
      <Head>
        <Font
          fontFamily="Inter"
          fallbackFontFamily={["Helvetica", "Arial", "sans-serif"]}
          webFont={{
            url: "https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLyfAZ9hiA.woff2",
            format: "woff2",
          }}
          fontWeight={400}
          fontStyle="normal"
        />

        <Font
          fontFamily="Inter"
          fallbackFontFamily={["Helvetica", "Arial", "sans-serif"]}
          webFont={{
            url: "https://fonts.gstatic.com/s/inter/v20/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuI6fAZ9hiA.woff2",
            format: "woff2",
          }}
          fontWeight={500}
          fontStyle="normal"
        />

        {head}
      </Head>
      {preview ? <Preview>{preview}</Preview> : null}

      <Tailwind config={{ presets: [pixelBasedPreset] }}>
        <Body className="m-auto bg-white font-sans tracking-tight">
          <Container className="mx-auto w-full max-w-[580px]">
            {children}
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};
