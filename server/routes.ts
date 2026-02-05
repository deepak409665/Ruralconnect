import { Express } from "express";
import http from "http";

export async function registerRoutes(app: Express) {
  // Example API route
  app.get("/api/hello", (_req, res) => {
    res.json({ message: "Hello from RuralConnect API!" });
  });

  // Create and return the HTTP server instance
  const server = http.createServer(app);
  return server;
}
