import type { Table, TableCell, TableRow, Text } from "mdast";
import type { ReactNode } from "react";
import { renderAst } from "../render";

interface MarkdownTableProps {
  node: Table;
}

export function MarkdownTable({ node }: MarkdownTableProps) {
  const [headerRow, ...bodyRows] = node.children;

  return (
    <table style={tableStyle}>
      <thead>
        <tr>{renderRow(headerRow, node.align)}</tr>
      </thead>
      <tbody>
        {bodyRows.map((row, i) => (
          <tr key={`row-${String(i)}`}>{renderRow(row, node.align)}</tr>
        ))}
      </tbody>
    </table>
  );
}

function renderRow(row: TableRow, align: Table["align"][number][]): ReactNode {
  return row.children.map((cell, i) => {
    const content = renderCell(cell);
    const alignment = align?.[i];
    const cellStyle = {
      border: "1px solid #ddd",
      padding: "8px",
      textAlign: (alignment ?? "left") as "left" | "center" | "right",
    };
    return (
      <td key={`cell-${String(i)}`} style={cellStyle}>
        {content}
      </td>
    );
  });
}

function renderCell(cell: TableCell): ReactNode {
  const content = cell.children.map((child, i) => (
    <span key={`c-${String(i)}`}>{renderAst(child)}</span>
  ));
  const isEmpty =
    cell.children.length === 0 ||
    (cell.children.length === 1 &&
      (cell.children[0] as Text).type === "text" &&
      (cell.children[0] as Text).value === "");
  if (isEmpty) return "\u00A0";
  return content;
}

const tableStyle = {
  borderCollapse: "collapse" as const,
  width: "100%",
};
