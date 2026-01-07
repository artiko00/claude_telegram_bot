import { Hono } from "hono";

export function createHealthServer(): Hono {
  const app = new Hono();

  app.get("/health", (c) => c.json({ status: "ok", timestamp: new Date().toISOString() }));

  return app;
}
