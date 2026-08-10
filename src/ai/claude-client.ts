import Anthropic from "@anthropic-ai/sdk";

export type ClaudeAnswer = {
  text: string;
  usage: {
    inputTokens: number;
    outputTokens: number;
  };
};

export class ClaudeClient {
  readonly #client: Anthropic;
  readonly #model: string;

  constructor(options: { apiKey: string; model: string }) {
    this.#client = new Anthropic({ apiKey: options.apiKey });
    this.#model = options.model;
  }

  async answer(options: { system: string; question: string }): Promise<ClaudeAnswer> {
    const message = await this.#client.messages.create({
      model: this.#model,
      max_tokens: 700,
      system: options.system,
      messages: [{ role: "user", content: options.question }]
    });

    const text = message.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n")
      .trim();

    if (!text) {
      throw new Error("Claude response did not contain a text block");
    }

    return {
      text,
      usage: {
        inputTokens: message.usage.input_tokens,
        outputTokens: message.usage.output_tokens
      }
    };
  }
}

