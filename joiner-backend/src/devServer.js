const http = require("node:http");
const { URL } = require("node:url");
const { config } = require("./config/env");
const { healthHandler } = require("./functions/health");
const { usersHandler, checkEmailHandler } = require("./functions/users");
const { groupsHandler } = require("./functions/groups");
const { licensesHandler } = require("./functions/licenses");
const { validateHandler, previewHandler, createHandler } = require("./functions/joiner");

function createRequest(req, bodyBuffer) {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  return {
    method: req.method,
    query: parsedUrl.searchParams,
    headers: req.headers,
    async json() {
      if (!bodyBuffer || bodyBuffer.length === 0) {
        throw new Error("empty body");
      }
      return JSON.parse(bodyBuffer.toString("utf8"));
    }
  };
}

function sendNodeResponse(res, functionResponse) {
  res.writeHead(functionResponse.status || 200, functionResponse.headers || { "Content-Type": "application/json" });
  res.end(JSON.stringify(functionResponse.jsonBody ?? {}));
}

async function route(req, res, bodyBuffer) {
  const request = createRequest(req, bodyBuffer);
  const routes = {
    "GET /api/health": healthHandler,
    "GET /api/users": usersHandler,
    "GET /api/users/check-email": checkEmailHandler,
    "GET /api/groups": groupsHandler,
    "GET /api/licenses": licensesHandler,
    "POST /api/joiner/validate": validateHandler,
    "POST /api/joiner/preview": previewHandler,
    "POST /api/joiner/create": createHandler
  };
  const key = `${req.method} ${new URL(req.url, `http://${req.headers.host}`).pathname}`;
  const handler = routes[key];
  if (!handler) {
    sendNodeResponse(res, { status: 404, jsonBody: { success: false, error: { code: "not_found", message: "Route not found." } } });
    return;
  }
  const response = await handler(request, { functionName: key });
  sendNodeResponse(res, response);
}

const server = http.createServer((req, res) => {
  const chunks = [];
  req.on("data", (chunk) => chunks.push(chunk));
  req.on("end", async () => {
    try {
      await route(req, res, Buffer.concat(chunks));
    } catch (error) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ success: false, error: { code: "internal_error", message: error.message } }));
    }
  });
});

server.listen(config.port, () => {
  console.log(`Joiner backend dev server listening on http://localhost:${config.port}`);
});
