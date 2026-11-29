const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const assistant = require("./netlify/functions/ai-assistant.js");

const root = __dirname;
const functionPath = "/.netlify/functions/ai-assistant";
const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp"
};
const maxBodyBytes = 8192;

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(body));
}

async function handleFunction(request, response) {
  if (request.method !== "POST") {
    sendJson(response, 405, { error: "Use POST to ask a question." });
    return;
  }

  const chunks = [];
  let totalBytes = 0;
  for await (const chunk of request) {
    totalBytes += chunk.length;
    if (totalBytes > maxBodyBytes) {
      sendJson(response, 413, { error: "Request is too large." });
      return;
    }
    chunks.push(chunk);
  }

  const result = await assistant.handler({
    httpMethod: request.method,
    headers: request.headers,
    body: Buffer.concat(chunks).toString("utf8"),
    path: functionPath
  });
  response.writeHead(result.statusCode, result.headers);
  response.end(result.body);
}

const server = http.createServer(async (request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
  } catch {
    response.writeHead(400).end("Bad request");
    return;
  }

  if (pathname === functionPath) {
    try {
      await handleFunction(request, response);
    } catch (error) {
      console.error("Local assistant function failed.", error);
      if (!response.headersSent) sendJson(response, 500, { error: "The local assistant could not complete this request." });
      else response.destroy(error);
    }
    return;
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" }).end("Method not allowed");
    return;
  }

  const relativePath = pathname === "/" ? "index.html" : pathname.slice(1);
  const filePath = path.resolve(root, relativePath);
  if (!filePath.startsWith(`${root}${path.sep}`)) {
    response.writeHead(403).end("Forbidden");
    return;
  }

  fs.stat(filePath, (statError, stats) => {
    if (statError || !stats.isFile()) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Not found");
      return;
    }

    response.writeHead(200, {
      "Content-Type": contentTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Content-Length": stats.size
    });
    if (request.method === "HEAD") {
      response.end();
      return;
    }
    fs.createReadStream(filePath).pipe(response);
  });
});

const port = Number(process.env.PORT) || 8888;
server.listen(port, "127.0.0.1", () => {
  console.log(`FuturePath AI local server: http://127.0.0.1:${port}`);
  console.log(process.env.GEMINI_API_KEY
    ? "Gemini key detected; live AI requests are enabled."
    : "No Gemini key detected; assistant responses will be labeled as demo answers.");
});
