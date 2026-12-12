import type { ReactNode } from "react";

export type MarkdownElement =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "p"
  | "a"
  | "ul"
  | "ol"
  | "li"
  | "blockquote"
  | "pre"
  | "code"
  | "img"
  | "hr"
  | "table"
  | "thead"
  | "tbody"
  | "tr"
  | "th"
  | "td"
  | "strong"
  | "em"
  | "del"
  | "br";

export type MarkdownStyleContext = {
  /** 0-based position within the current list (li only). */
  index?: number;
  /** 0-based position within thead or tbody (tr, th, td only). */
  row?: number;
  /** 0-based column position (tr, th, td only). */
  column?: number;
  /** Alignment parsed from Markdown column markers (th, td only). */
  align?: "center" | "left" | "right";
  /** Link destination (a only). */
  href?: string;
  /** Image source (img only). */
  src?: string;
  /** Image alt text (img only). */
  alt?: string;
  /** Tooltip text (a, img only). */
  title?: string;
  /** 1-based list position the ordered list starts at (ol only). */
  start?: number;
  /** Default class list of the element; empty defaults come through as undefined. */
  defaultClassName?: string;
};

export type MarkdownStyleRenderer = (
  content: ReactNode,
  context: MarkdownStyleContext,
) => ReactNode;

export type MarkdownStyle = string | MarkdownStyleRenderer;

export type MarkdownStyles = Partial<Record<MarkdownElement, MarkdownStyle>>;

export const defaultMarkdownStyles: Record<MarkdownElement, string> = {
  h1: "text-[40px] font-medium pt-5",
  h2: "text-[32px] font-medium pt-5",
  h3: "text-[28px] font-medium pt-5",
  h4: "text-[24px] font-medium pt-5",
  h5: "text-[20px] font-medium pt-5",
  h6: "text-[16px] font-medium pt-5",
  p: "",
  // Tailwind's `underline` emits `text-decoration-line`, which Outlook drops; the shorthand does not.
  a: "text-[#007bff] [text-decoration:underline]",
  ul: "",
  ol: "",
  li: "",
  blockquote:
    "bg-[#f9f9f9] border-l-[10px] border-l-[#ccc] my-[1.5em] mx-[10px] p-[1em_10px]",
  pre: "bg-[#f8f8f8] p-2.5 pb-px mb-5 text-[87.5%] text-[#212529] font-mono break-words",
  code: "text-[#212529] text-[87.5%] bg-[#f8f8f8] font-mono break-words",
  img: "block w-full h-auto object-contain rounded-[10px]",
  hr: "",
  table: "",
  thead: "",
  tbody: "",
  tr: "",
  th: "",
  td: "",
  strong: "font-bold",
  em: "italic",
  del: "",
  br: "",
};
