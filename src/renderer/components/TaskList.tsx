import type { List } from "mdast";
import { renderAst } from "../render";

interface TaskListProps {
  node: List;
}

export function TaskList({ node }: TaskListProps) {
  const hasCheckboxes = node.children.some(
    (item) => item.checked !== null && item.checked !== undefined,
  );

  if (!hasCheckboxes) {
    return renderRegularList(node);
  }
  return renderTaskList(node);
}

function renderTaskList(node: List) {
  return (
    <ul style={{ listStyle: "none", padding: "0" }}>
      {node.children.map((item, i) => (
        <li key={`task-${String(i)}`} style={{ padding: "4px 0" }}>
          {item.checked ? "☑" : "☐"}{" "}
          {item.children.map((child, j) => (
            <span key={`task-child-${String(j)}`}>{renderAst(child)}</span>
          ))}
        </li>
      ))}
    </ul>
  );
}

function renderRegularList(node: List) {
  const Tag = node.ordered ? "ol" : "ul";
  return (
    <Tag start={node.ordered ? node.start : undefined}>
      {node.children.map((item, i) => (
        <li key={`item-${String(i)}`}>
          {item.children.map((child, j) => (
            <div key={`child-${String(j)}`}>{renderAst(child)}</div>
          ))}
        </li>
      ))}
    </Tag>
  );
}
