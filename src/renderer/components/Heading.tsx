import { Heading as EmailHeading } from "@react-email/components";
import type { Heading as HeadingNode } from "mdast";
import type { ReactNode } from "react";

interface HeadingProps {
  node: HeadingNode;
  children: ReactNode;
}

const headingStyles: Record<number, object> = {
  1: { fontSize: "32px", fontWeight: "bold", margin: "16px 0 8px 0" },
  2: { fontSize: "24px", fontWeight: "bold", margin: "14px 0 6px 0" },
  3: { fontSize: "20px", fontWeight: "bold", margin: "12px 0 6px 0" },
  4: { fontSize: "16px", fontWeight: "bold", margin: "10px 0 4px 0" },
  5: { fontSize: "14px", fontWeight: "bold", margin: "8px 0 4px 0" },
  6: { fontSize: "12px", fontWeight: "bold", margin: "8px 0 4px 0" },
};

export function Heading({ node, children }: HeadingProps) {
  return (
    <EmailHeading
      as={`h${node.depth}` as "h1"}
      style={headingStyles[node.depth] ?? headingStyles[1]}
    >
      {children}
    </EmailHeading>
  );
}
