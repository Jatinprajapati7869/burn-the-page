import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const langFile = process.env.MOCK_LANG_FILE || resolve(root, "tests/fixtures/recorded-stream.lang");
const port = Number(process.env.MOCK_OPENAI_PORT || 4180);

function cors(res) {
  res.setHeader("access-control-allow-origin", "*");
  res.setHeader("access-control-allow-headers", "content-type, authorization");
  res.setHeader("access-control-allow-methods", "POST, OPTIONS");
}

function loadLang() {
  if (!existsSync(langFile)) return 'root = EasyPage("Easy Mode", "Mock", [], bar)\nbar = EasyBar("Fill the real form", "Not now", @ApplyFill(), @Dismiss())\n';
  return readFileSync(langFile, "utf8");
}

const server = createServer((req, res) => {
  cors(res);
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }
  if (req.method !== "POST" || !req.url?.includes("/chat/completions")) {
    res.writeHead(404);
    res.end("not found");
    return;
  }
  const lang = loadLang();
  res.writeHead(200, {
    "content-type": "text/event-stream; charset=utf-8",
    "cache-control": "no-cache",
    connection: "keep-alive",
  });
  const chunkSize = 18;
  let i = 0;
  const tick = () => {
    if (i >= lang.length) {
      res.write("data: [DONE]\n\n");
      res.end();
      return;
    }
    const piece = lang.slice(i, i + chunkSize);
    i += chunkSize;
    const payload = JSON.stringify({ choices: [{ delta: { content: piece } }] });
    res.write(`data: ${payload}\n\n`);
    setTimeout(tick, 8);
  };
  tick();
});

server.listen(port, "127.0.0.1", () => {
  process.stdout.write(`mock openai on 127.0.0.1:${port}\n`);
});
