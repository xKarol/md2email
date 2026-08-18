import { watch } from "node:fs";
import { createServer } from "node:http";
import { resolve } from "node:path";
import { renderMarkdown } from "~/core/render-markdown";

const PORT = 3000;
const EXAMPLES_DIR = resolve(import.meta.dir, "../../examples");

const SSE_SCRIPT = `
<script>
  const evtSource = new EventSource("/events");
  evtSource.onmessage = (e) => {
    if (e.data === "reload") location.reload();
  };
</script>
`;

function buildHTML(title: string, body: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      max-width: 800px;
      margin: 0 auto;
      padding: 2rem;
      background: #fff;
      color: #333;
    }
  </style>
  ${SSE_SCRIPT}
</head>
<body>
  ${body}
</body>
</html>`;
}

let clients: ((data: string) => void)[] = [];

const server = createServer(async (req, res) => {
  if (req.url === "/events") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    res.write("data: connected\n\n");
    const write = res.write.bind(res);
    clients.push(write);
    req.on("close", () => {
      clients = clients.filter((c) => c !== write);
    });
    return;
  }

  if (req.url === "/") {
    try {
      const md = await Bun.file(resolve(EXAMPLES_DIR, "email.md")).text();
      const { html: body } = await renderMarkdown({
        markdownContent: md,
        prettyOutput: true,
      });
      res.writeHead(200, {
        "Content-Type": "text/html",
        "Cache-Control": "no-cache, no-store, must-revalidate",
      });
      res.end(buildHTML("email", body));
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
    }
    return;
  }

  const slug = req.url?.slice(1) ?? "";
  const mdFile = resolve(EXAMPLES_DIR, `${slug}.md`);

  try {
    const md = await Bun.file(mdFile).text();
    const { html: body } = await renderMarkdown({
      markdownContent: md,
      prettyOutput: true,
    });
    res.writeHead(200, {
      "Content-Type": "text/html",
      "Cache-Control": "no-cache, no-store, must-revalidate",
    });
    res.end(buildHTML(slug, body));
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
  }
});

watch(EXAMPLES_DIR, { recursive: true }, () => {
  for (const write of clients) {
    write("data: reload\n\n");
  }
});

server.listen(PORT, () => {
  console.log(`md2email dev server running at http://localhost:${PORT}`);
  console.log(`Watching ${EXAMPLES_DIR} for changes...`);
});
