import { Img, Link } from "@react-email/components";
import type {
  Blockquote,
  Code,
  Delete,
  Emphasis,
  Heading as HeadingType,
  InlineCode,
  Link as LinkNode,
  ListNode,
  Node,
  Paragraph,
  Root,
  Strong,
  Table,
  Text,
} from "mdast";
import type { ReactNode } from "react";
import { CodeBlock } from "./components/CodeBlock";
import { Heading } from "./components/Heading";
import { MarkdownTable } from "./components/MarkdownTable";
import { TaskList } from "./components/TaskList";

function renderChildren(
  node: { children?: Node[] },
  prefix: string,
): ReactNode[] {
  if (!node.children) return [];
  return node.children.map((child, i) => (
    <span key={`${prefix}-${child.type}-${String(i)}`}>{renderAst(child)}</span>
  ));
}

export function renderAst(node: Node): ReactNode {
  switch (node.type) {
    case "root":
      return (node as Root).children.map((child, i) => (
        <span key={`root-${child.type}-${String(i)}`}>{renderAst(child)}</span>
      ));

    case "heading":
      return (
        <Heading node={node as HeadingType}>
          {renderChildren(node as HeadingType, "h")}
        </Heading>
      );

    case "paragraph":
      return <p>{renderChildren(node as Paragraph, "p")}</p>;

    case "strong":
      return <strong>{renderChildren(node as Strong, "s")}</strong>;

    case "emphasis":
      return <em>{renderChildren(node as Emphasis, "e")}</em>;

    case "delete":
      return <del>{renderChildren(node as Delete, "d")}</del>;

    case "inlineCode":
      return <code>{(node as InlineCode).value}</code>;

    case "text":
      return (node as Text).value;

    case "break":
      return <br />;

    case "link": {
      const linkNode = node as LinkNode;
      return (
        <Link href={linkNode.url} target="_blank" rel="noopener noreferrer">
          {renderChildren(linkNode, "a")}
        </Link>
      );
    }

    case "image": {
      const imgNode = node as import("mdast").Image;
      return (
        <Img
          src={imgNode.url}
          alt={imgNode.alt ?? ""}
          style={{ maxWidth: "100%" }}
        />
      );
    }

    case "thematicBreak":
      return <hr />;

    case "blockquote":
      return (
        <blockquote
          style={{
            borderLeft: "4px solid #ccc",
            paddingLeft: "16px",
            margin: "16px 0",
          }}
        >
          {renderChildren(node as Blockquote, "bq")}
        </blockquote>
      );

    case "list":
      return <TaskList node={node as ListNode} />;

    case "listItem":
      return <li>{renderChildren(node as ListNode, "li")}</li>;

    case "code":
      return <CodeBlock node={node as Code} />;

    case "table":
      return <MarkdownTable node={node as Table} />;

    default:
      console.error(`Unsupported node type: ${node.type}`);
      return null;
  }
}
