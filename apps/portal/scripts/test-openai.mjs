import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";

const model = "gpt-6.1-terra";

console.log("ForgeIQ AI inference test");
console.log("Provider: OpenAI direct");
console.log("Framework: Vercel AI SDK");
console.log("Model:", model);

const start = performance.now();

try {
  const result = await generateText({
    model: openai(model),
    prompt:
      "Explain in two short sentences why enterprise " +
      "application governance is important for citizen developers.",
    maxOutputTokens: 1024,
    maxRetries: 0,
    abortSignal: AbortSignal.timeout(60000),
    providerOptions: {
      openai: {
        store: false,
      },
    },
  });

  if (!result.text.trim()) {
    throw new Error("Model returned no text.");
  }

  console.log("\nAI response:");
  console.log(result.text);

  console.log("\nExecution metrics:");
  console.log(
    "Latency:",
    Math.round(performance.now() - start),
    "ms"
  );
  console.log("Finish reason:", result.finishReason);
  console.log("Token usage:", result.usage);
  console.log("\nAI inference test: PASSED");
} catch (error) {
  console.error("\nAI inference test: FAILED");
  console.error("Error type:", error.name);
  console.error("HTTP status:", error.statusCode ?? "Unavailable");
  process.exitCode = 1;
}
