import { resolve } from "node:path";

import express from "express";

import type { AppConfig } from "./config.js";
import { fictionalProfiles } from "./fixtures/fictional-profiles.js";

export function createApp(config: AppConfig) {
  const app = express();

  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));

  app.get("/health", (_request, response) => {
    response.json({ status: "ok", ai: "not-implemented" });
  });

  app.get("/docs", (_request, response) => {
    response.json({
      title: "AI Saju Agent Workshop API",
      routes: [
        { method: "GET", path: "/health", implemented: true },
        { method: "GET", path: "/docs", implemented: true },
        { method: "POST", path: "/api/chat", implemented: false }
      ],
      modelConfigured: Boolean(config.claudeModel),
      apiKeyConfigured: Boolean(config.anthropicApiKey)
    });
  });

  app.get("/api/profiles", (_request, response) => {
    response.json({ profiles: fictionalProfiles });
  });

  app.post("/api/chat", (_request, response) => {
    response.status(501).json({
      error: "AI_FEATURE_NOT_IMPLEMENTED",
      message: "Prompt 01을 Claude Code에 입력해 첫 AI 응답을 구현하세요."
    });
  });

  app.use(express.static(resolve(process.cwd(), "public")));

  app.use("/api", (_request, response) => {
    response.status(404).json({ error: "API_ROUTE_NOT_FOUND" });
  });

  app.use((_request, response) => {
    response.status(404).json({ error: "NOT_FOUND" });
  });

  return app;
}

