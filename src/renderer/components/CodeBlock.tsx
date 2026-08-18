import type { Code } from "mdast";

interface CodeBlockProps {
  node: Code;
}

export function CodeBlock({ node }: CodeBlockProps) {
  return (
    <pre style={preStyle}>
      <code data-language={node.lang ?? undefined} style={codeStyle}>
        {node.value}
      </code>
    </pre>
  );
}

const preStyle = {
  backgroundColor: "#f4f4f4",
  padding: "12px",
  borderRadius: "4px",
  overflowX: "auto",
  fontSize: "14px",
  lineHeight: "1.5",
};

const codeStyle = {
  fontFamily: "monospace",
};
