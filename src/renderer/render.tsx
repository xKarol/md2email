import type { Heading as HeadingType, Node, Root, Text } from "mdast";
import type { ReactNode } from "react";
import { Heading } from "./components/Heading";

export function renderAst(node: Node): ReactNode {
  switch (node.type) {
    case "root":
      return (node as Root).children.map((child, i) => (
        <span key={child.type + String(i)}>{renderAst(child)}</span>
      ));
    case "heading":
      return (
        <Heading node={node as HeadingType}>
          {(node as HeadingType).children.map((child, i) => (
            <span key={child.type + String(i)}>{renderAst(child)}</span>
          ))}
        </Heading>
      );
    case "text":
      return (node as Text).value;
    default:
      return null;
  }
}
