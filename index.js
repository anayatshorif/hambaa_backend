import "dotenv/config";
import app from "./src/app.js";
import connectDatabase from "./config/database.js";

let serverPromise = null;

const ensureServer = () => {
  if (!serverPromise) {
    serverPromise = (async () => {
      if (!process.env.MONGODB_URI) {
        throw new Error("MONGODB_URI is not configured");
      }

      await connectDatabase();

      const server = app.listen(0, "127.0.0.1");

      await new Promise((resolve, reject) => {
        server.once("listening", resolve);
        server.once("error", reject);
      });

      return server.address().port;
    })().catch((err) => {
      serverPromise = null;
      throw err;
    });
  }

  return serverPromise;
};

const cleanHeaders = (headers, omittedKeys) => {
  const result = {};
  const omitted = new Set(omittedKeys.map((key) => key.toLowerCase()));

  for (const [key, value] of Object.entries(headers || {})) {
    if (!omitted.has(key.toLowerCase())) {
      result[key] = value;
    }
  }

  return result;
};

export default async ({ req, res, error }) => {
  try {
    const port = await ensureServer();

    // Appwrite exposes the request path separately in most runtimes, but use
    // the URL as a fallback and normalize it before forwarding to Express.
    const incomingPath = req.path || req.url || "/";
    const pathname = new URL(incomingPath, "http://localhost").pathname;
    const normalizedPath = `/${pathname.split("/").filter(Boolean).join("/")}`;
    const query = req.queryString ? `?${req.queryString}` : "";
    const target = `http://127.0.0.1:${port}${normalizedPath}${query}`;

    const hasBody = !["GET", "HEAD"].includes(req.method);
    const headers = cleanHeaders(req.headers, [
      "host",
      "content-length",
      "connection",
    ]);

    const upstream = await fetch(target, {
      method: req.method,
      headers,
      body: hasBody && req.bodyText ? req.bodyText : undefined,
    });

    const body = await upstream.text();
    const responseHeaders = cleanHeaders(
      Object.fromEntries(upstream.headers.entries()),
      ["content-encoding", "content-length", "transfer-encoding"]
    );

    return res.text(body, upstream.status, responseHeaders);
  } catch (err) {
    error("HAMBAA function error:", err.message);

    return res.json(
      {
        success: false,
        message: "Internal server error",
        error: err.message,
      },
      500
    );
  }
};
