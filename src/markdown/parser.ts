import { remark } from "remark";
import remarkGfm from "remark-gfm";
import type { MdastRoot } from "./types";

const processor = remark().use(remarkGfm);

export function parseMarkdown(markdown: string): MdastRoot {
  return processor.runSync(processor.parse(markdown)) as MdastRoot;
}
