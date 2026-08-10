import { resolve } from "node:path";

import express from "express";

import type { AppConfig } from "./config.js";
import { fictionalProfiles } from "./fixtures/fictional-profiles.js";
import { createSajuChatService, parseChatRequest } from "./services/saju-chat-service.js";

export function createApp(config: AppConfig) {
  const app = express();
  const chatService = createSajuChatService(config);

  app.disable("x-powered-by");
  app.use(express.json({ limit: "16kb" }));

  app.get("/health", (_request, response) => {
    response.json({ status: "ok", ai: chatService ? "ready" : "configuration-required" });
  });

  app.get("/docs", (_request, response) => {
    response.json({
      title: "AI Saju Agent Workshop API",
      routes: [
        { method: "GET", path: "/health", implemented: true },
        { method: "GET", path: "/docs", implemented: true },
        { method: "POST", path: "/api/chat", implemented: true }
      ],
      modelConfigured: Boolean(config.claudeModel),
      apiKeyConfigured: Boolean(config.anthropicApiKey)
    });
  });

  app.get("/api/profiles", (_request, response) => {
    response.json({ profiles: fictionalProfiles });
  });

  app.post("/api/chat", async (request, response) => {
    if (!chatService) {
      response.status(503).json({
        error: "CLAUDE_NOT_CONFIGURED",
        message: "CLAUDE_MODEL과 ANTHROPIC_API_KEY를 .env에 설정하세요."
      });
      return;
    }

    const parsed = parseChatRequest(request.body);
    if (!parsed) {
      response.status(400).json({ error: "INVALID_CHAT_REQUEST" });
      return;
    }

    try {
      response.json(await chatService.run(parsed));
    } catch (error) {
      console.error("Claude request failed", error instanceof Error ? error.name : "UnknownError");
      response.status(502).json({
        error: "CLAUDE_REQUEST_FAILED",
        message: "Claude API 요청에 실패했습니다. 서버 로그에서 오류 유형을 확인하세요."
      });
    }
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
