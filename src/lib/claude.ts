import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000;

export class ClaudeAPIError extends Error {
  constructor(
    message: string,
    public readonly retryable: boolean,
    public readonly statusCode?: number
  ) {
    super(message);
    this.name = "ClaudeAPIError";
  }
}

function isRetryable(error: unknown): boolean {
  if (error instanceof Anthropic.APIError) {
    // Rate limit, server errors, timeout — all retryable
    return error.status === 429 || error.status >= 500 || error.status === 408;
  }
  if (error instanceof Error) {
    const msg = error.message.toLowerCase();
    return (
      msg.includes("timeout") ||
      msg.includes("econnreset") ||
      msg.includes("socket hang up") ||
      msg.includes("network") ||
      msg.includes("fetch failed")
    );
  }
  return false;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callClaudeRaw(
  systemPrompt: string,
  userMessage: string
): Promise<string> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
  });

  const block = message.content[0];
  if (block.type === "text") {
    return block.text;
  }
  throw new ClaudeAPIError("Unexpected response format", false);
}

export async function callClaude(
  systemPrompt: string,
  userMessage: string
): Promise<string> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await callClaudeRaw(systemPrompt, userMessage);
    } catch (error) {
      lastError = error;

      if (attempt < MAX_RETRIES && isRetryable(error)) {
        const delay = BASE_DELAY_MS * Math.pow(2, attempt);
        console.warn(
          `Claude API attempt ${attempt + 1} failed, retrying in ${delay}ms...`
        );
        await sleep(delay);
        continue;
      }

      break;
    }
  }

  // Classify the final error
  if (lastError instanceof Anthropic.APIError) {
    throw new ClaudeAPIError(
      lastError.status === 429
        ? "Rate limited — too many requests"
        : `API error (${lastError.status})`,
      lastError.status === 429 || lastError.status >= 500,
      lastError.status
    );
  }

  throw new ClaudeAPIError(
    lastError instanceof Error ? lastError.message : "Unknown error",
    false
  );
}

/**
 * Extract JSON from Claude's response, handling common issues:
 * - Markdown fences (```json ... ```)
 * - Leading/trailing text around JSON
 * - Truncated responses
 */
export function extractJSON<T>(raw: string): T {
  let cleaned = raw.trim();

  // Strip markdown fences
  const fenceMatch = cleaned.match(/```(?:json)?\s*\n?([\s\S]*?)```/);
  if (fenceMatch) {
    cleaned = fenceMatch[1].trim();
  }

  // Try direct parse first
  try {
    return JSON.parse(cleaned);
  } catch {
    // Fall through to recovery
  }

  // Try to find JSON array or object boundaries
  const jsonStart = cleaned.search(/[\[{]/);
  if (jsonStart === -1) {
    throw new ClaudeAPIError("No JSON found in response", false);
  }

  const startChar = cleaned[jsonStart];
  const endChar = startChar === "[" ? "]" : "}";

  // Find matching closing bracket (handling nesting)
  let depth = 0;
  let jsonEnd = -1;
  for (let i = jsonStart; i < cleaned.length; i++) {
    if (cleaned[i] === startChar) depth++;
    if (cleaned[i] === endChar) depth--;
    if (depth === 0) {
      jsonEnd = i;
      break;
    }
  }

  if (jsonEnd === -1) {
    // Truncated — try to repair by closing open brackets
    let repair = cleaned.slice(jsonStart);
    // Remove the last potentially incomplete item (after last comma)
    const lastComma = repair.lastIndexOf(",");
    if (lastComma > 0) {
      repair = repair.slice(0, lastComma);
    }
    // Close any open brackets
    const openBrackets = (repair.match(/\[/g) || []).length;
    const closeBrackets = (repair.match(/\]/g) || []).length;
    const openBraces = (repair.match(/\{/g) || []).length;
    const closeBraces = (repair.match(/\}/g) || []).length;
    repair += "}".repeat(Math.max(0, openBraces - closeBraces));
    repair += "]".repeat(Math.max(0, openBrackets - closeBrackets));

    try {
      return JSON.parse(repair);
    } catch {
      throw new ClaudeAPIError("Failed to parse response as JSON", false);
    }
  }

  try {
    return JSON.parse(cleaned.slice(jsonStart, jsonEnd + 1));
  } catch {
    throw new ClaudeAPIError("Malformed JSON in response", false);
  }
}
