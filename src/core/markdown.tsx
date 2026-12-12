import { Marked, type Token, type Tokens } from "marked";
import {
  cloneElement,
  createElement,
  isValidElement,
  type ReactNode,
} from "react";
import {
  defaultMarkdownStyles,
  type MarkdownElement,
  type MarkdownStyle,
  type MarkdownStyleContext,
  type MarkdownStyles,
} from "~/core/styles";

export type MarkdownResolvedStyles = Record<MarkdownElement, MarkdownStyle>;

type KeyGenerator = () => string;

// A dedicated instance keeps the host application's global `marked` configuration out of this renderer.
const markdownParser = new Marked();

type StyledElementOptions = {
  props?: Record<string, unknown>;
  context?: Omit<MarkdownStyleContext, "defaultClassName">;
  children?: ReactNode;
};

// Render-props take over the element completely, so content is null for void elements (br, hr, img).
function renderStyled(
  element: MarkdownElement,
  style: MarkdownStyle,
  key: string,
  { props, context, children }: StyledElementOptions,
): ReactNode {
  if (typeof style === "function") {
    const node = style(children ?? null, {
      ...context,
      defaultClassName: defaultMarkdownStyles[element] || undefined,
    });

    return isValidElement(node) && node.key === null
      ? cloneElement(node, { key })
      : node;
  }

  return createElement(
    element,
    { ...props, key, className: style || undefined },
    children,
  );
}

function createKeyGenerator(): KeyGenerator {
  let counter = 0;
  return () => `md-${counter++}`;
}

export function resolveMarkdownStyles(
  styles: MarkdownStyles = {},
): MarkdownResolvedStyles {
  const resolved: MarkdownResolvedStyles = { ...defaultMarkdownStyles };

  for (const element of Object.keys(styles) as MarkdownElement[]) {
    const style = styles[element];

    if (typeof style === "function") {
      resolved[element] = style;
    } else if (style) {
      resolved[element] = [resolved[element] as string, style]
        .filter(Boolean)
        .join(" ");
    }
  }

  return resolved;
}

export function renderMarkdownContent(
  markdown: string,
  styles: MarkdownResolvedStyles,
): ReactNode[] {
  const nextKey = createKeyGenerator();

  return markdownParser
    .lexer(markdown)
    .map((token) => renderBlockToken(token, styles, nextKey, true));
}

function renderBlockToken(
  token: Token,
  styles: MarkdownResolvedStyles,
  nextKey: KeyGenerator,
  top: boolean,
  leading?: ReactNode,
): ReactNode {
  const key = nextKey();

  switch (token.type) {
    // Link definitions and blank lines produce no output.
    case "def":
    case "space":
      return null;

    case "heading": {
      const heading = token as Tokens.Heading;
      const tag = `h${heading.depth}` as MarkdownElement;

      return renderStyled(tag, styles[tag], key, {
        children: renderInlineTokens(heading.tokens, styles, nextKey),
      });
    }

    case "paragraph": {
      const paragraph = token as Tokens.Paragraph;

      return renderStyled("p", styles.p, key, {
        children: renderInlineTokens(paragraph.tokens, styles, nextKey),
      });
    }

    case "text": {
      const text = token as Tokens.Text;
      const content = text.tokens
        ? renderInlineTokens(text.tokens, styles, nextKey)
        : renderText(text, key);

      if (!top) {
        return content;
      }

      return renderStyled("p", styles.p, key, {
        children: [leading, leading ? " " : null, content],
      });
    }

    case "hr":
      return renderStyled("hr", styles.hr, key, {});

    case "blockquote": {
      const blockquote = token as Tokens.Blockquote;

      return renderStyled("blockquote", styles.blockquote, key, {
        children: blockquote.tokens.map((child) =>
          renderBlockToken(child, styles, nextKey, true),
        ),
      });
    }

    case "list": {
      const list = token as Tokens.List;
      const items = list.items.map((item, index) =>
        renderListItem(item, styles, nextKey, index),
      );

      if (list.ordered) {
        return renderStyled("ol", styles.ol, key, {
          props: {
            start:
              typeof list.start === "number" && list.start !== 1
                ? list.start
                : undefined,
          },
          context: {
            start: typeof list.start === "number" ? list.start : undefined,
          },
          children: items,
        });
      }

      return renderStyled("ul", styles.ul, key, { children: items });
    }

    case "code": {
      const code = token as Tokens.Code;

      return renderStyled("pre", styles.pre, key, {
        children: <code>{code.text}</code>,
      });
    }

    case "table": {
      const table = token as Tokens.Table;
      const headerCells = table.header.map((cell, index) =>
        renderTableCell(cell, styles, nextKey, true, 0, index),
      );

      return renderStyled("table", styles.table, key, {
        children: [
          renderStyled("thead", styles.thead, nextKey(), {
            children: renderStyled("tr", styles.tr, nextKey(), {
              context: { row: 0 },
              children: headerCells,
            }),
          }),
          renderStyled("tbody", styles.tbody, nextKey(), {
            children: table.rows.map((row, rowIndex) =>
              renderTableRow(row, styles, nextKey, rowIndex),
            ),
          }),
        ],
      });
    }

    case "html": {
      const html = token as Tokens.HTML;

      // biome-ignore lint/security/noDangerouslySetInnerHtml: markdown authors write raw HTML on purpose
      return <div key={key} dangerouslySetInnerHTML={{ __html: html.text }} />;
    }

    default:
      return null;
  }
}

function renderTableRow(
  row: Tokens.TableCell[],
  styles: MarkdownResolvedStyles,
  nextKey: KeyGenerator,
  rowIndex: number,
): ReactNode {
  return renderStyled("tr", styles.tr, nextKey(), {
    context: { row: rowIndex },
    children: row.map((cell, columnIndex) =>
      renderTableCell(cell, styles, nextKey, false, rowIndex, columnIndex),
    ),
  });
}

function renderListItem(
  item: Tokens.ListItem,
  styles: MarkdownResolvedStyles,
  nextKey: KeyGenerator,
  index: number,
): ReactNode {
  const key = nextKey();
  const checkbox = item.task ? (
    <input type="checkbox" checked={item.checked === true} disabled readOnly />
  ) : null;

  // marked renders the checkbox inside the first paragraph of a loose item and next to the text of a tight one.
  const inParagraph =
    item.loose && item.tokens[0]?.type === "text" ? checkbox : null;
  const siblingCheckbox = inParagraph ? null : checkbox;

  const children = item.tokens.map((token, childIndex) =>
    renderBlockToken(
      token,
      styles,
      nextKey,
      item.loose,
      childIndex === 0 ? inParagraph : undefined,
    ),
  );

  return renderStyled("li", styles.li, key, {
    context: { index },
    children: [siblingCheckbox, siblingCheckbox ? " " : null, ...children],
  });
}

function renderTableCell(
  cell: Tokens.TableCell,
  styles: MarkdownResolvedStyles,
  nextKey: KeyGenerator,
  header: boolean,
  rowIndex: number,
  columnIndex: number,
): ReactNode {
  const key = nextKey();
  const content = renderInlineTokens(cell.tokens, styles, nextKey);
  const align = cell.align ?? undefined;
  const context = { align, row: rowIndex, column: columnIndex };

  return renderStyled(
    header ? "th" : "td",
    header ? styles.th : styles.td,
    key,
    {
      props: { align },
      context,
      children: content,
    },
  );
}

function renderInlineTokens(
  tokens: Token[] | undefined,
  styles: MarkdownResolvedStyles,
  nextKey: KeyGenerator,
): ReactNode[] {
  if (!tokens) {
    return [];
  }

  return splitInlineTokens(tokens).flatMap((segment) =>
    segment.some((token) => token.type === "html")
      ? [renderRawInline(segment, nextKey)]
      : segment.map((token) => renderInlineToken(token, styles, nextKey)),
  );
}

const VOID_HTML_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

function htmlTagName(raw: string): string | undefined {
  return /^<\s*([a-zA-Z][\w:-]*)/.exec(raw)?.[1]?.toLowerCase();
}

function htmlClosingTagName(raw: string): string | undefined {
  return /^<\s*\/\s*([a-zA-Z][\w:-]*)/.exec(raw)?.[1]?.toLowerCase();
}

function isSelfContainedHtmlTag(raw: string): boolean {
  const name = htmlTagName(raw);

  if (name === undefined) {
    return true;
  }

  return VOID_HTML_TAGS.has(name) || /\/>\s*$/.test(raw);
}

// marked renders raw HTML verbatim, so it is split off to keep the styled siblings as React elements.
function splitInlineTokens(tokens: Token[]): Token[][] {
  const segments: Token[][] = [];
  let plain: Token[] = [];
  let raw: Token[] = [];
  let regionTag: string | undefined;
  let regionDepth = 0;

  const pushPlain = () => {
    if (plain.length > 0) {
      segments.push(plain);
      plain = [];
    }
  };

  const pushRaw = () => {
    if (raw.length > 0) {
      segments.push(raw);
      raw = [];
    }

    regionTag = undefined;
    regionDepth = 0;
  };

  for (const token of tokens) {
    if (token.type !== "html") {
      if (raw.length > 0) {
        raw.push(token);
      } else {
        plain.push(token);
      }

      continue;
    }

    if (raw.length === 0) {
      pushPlain();
      raw.push(token);

      if (isSelfContainedHtmlTag(token.text)) {
        pushRaw();
      } else {
        regionTag = htmlTagName(token.text);
        regionDepth = 1;
      }

      continue;
    }

    raw.push(token);

    const closing = htmlClosingTagName(token.text);

    if (closing !== undefined) {
      if (closing === regionTag) {
        regionDepth -= 1;

        if (regionDepth === 0) {
          pushRaw();
        }
      }

      continue;
    }

    if (
      htmlTagName(token.text) === regionTag &&
      !isSelfContainedHtmlTag(token.text)
    ) {
      regionDepth += 1;
    }
  }

  pushPlain();
  pushRaw();

  return segments;
}

function renderRawInline(tokens: Token[], nextKey: KeyGenerator): ReactNode {
  return (
    <span
      key={nextKey()}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: markdown authors write raw HTML on purpose
      dangerouslySetInnerHTML={{
        __html: markdownParser.Parser.parseInline(
          tokens,
          markdownParser.defaults,
        ),
      }}
    />
  );
}

const HTML_ENTITY_REFERENCE = /&(?:#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);/;

// React escapes "&" in text children, so an entity reference would be shown literally.
function renderText(text: Tokens.Text, key: string): ReactNode {
  if (text.escaped === true || !HTML_ENTITY_REFERENCE.test(text.text)) {
    return text.text;
  }

  return (
    <span
      key={key}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: marked escapes the text and keeps entity references intact
      dangerouslySetInnerHTML={{
        __html: markdownParser.Parser.parseInline(
          [{ type: "text", raw: text.text, text: text.text }],
          markdownParser.defaults,
        ),
      }}
    />
  );
}

function renderInlineToken(
  token: Token,
  styles: MarkdownResolvedStyles,
  nextKey: KeyGenerator,
): ReactNode {
  const key = nextKey();

  switch (token.type) {
    case "text": {
      const text = token as Tokens.Text;

      if (text.tokens) {
        return renderInlineTokens(text.tokens, styles, nextKey);
      }

      return renderText(text, key);
    }

    case "escape": {
      const escaped = token as Tokens.Escape;

      return escaped.text;
    }

    case "strong": {
      const strong = token as Tokens.Strong;

      return renderStyled("strong", styles.strong, key, {
        children: renderInlineTokens(strong.tokens, styles, nextKey),
      });
    }

    case "em": {
      const em = token as Tokens.Em;

      return renderStyled("em", styles.em, key, {
        children: renderInlineTokens(em.tokens, styles, nextKey),
      });
    }

    case "del": {
      const del = token as Tokens.Del;

      return renderStyled("del", styles.del, key, {
        children: renderInlineTokens(del.tokens, styles, nextKey),
      });
    }

    case "codespan": {
      const codespan = token as Tokens.Codespan;

      return renderStyled("code", styles.code, key, {
        children: codespan.text,
      });
    }

    case "br":
      return renderStyled("br", styles.br, key, {});

    case "link": {
      const link = token as Tokens.Link;
      const title = link.title ?? undefined;

      return renderStyled("a", styles.a, key, {
        props: { href: link.href, title, target: "_blank", rel: "noopener" },
        context: { href: link.href, title },
        children: renderInlineTokens(link.tokens, styles, nextKey),
      });
    }

    case "image": {
      const image = token as Tokens.Image;
      const title = image.title ?? undefined;

      return renderStyled("img", styles.img, key, {
        props: { src: image.href, alt: image.text, title },
        context: { src: image.href, alt: image.text, title },
      });
    }

    default:
      return null;
  }
}
