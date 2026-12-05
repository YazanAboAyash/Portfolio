/**
 * @author © ColdByDefault
 * @license Copyright (c) 2026 ColdByDefault. All rights reserved.
 * @version 7.x.x
 */

import type { NextRequest } from "next/server";
import { NextResponse, after } from "next/server";
import { z } from "zod";
import { randomBytes } from "crypto";
import { openai } from "@ai-sdk/openai";
import {
  convertToModelMessages,
  isStepCount,
  smoothStream,
  streamText,
  tool,
  validateUIMessages,
  type ToolSet,
} from "ai";
import type {
  ChatBotErrorCode,
  ChatBotRateLimit,
  ChatBotConfig,
  ChatBotRequestContext,
  ReemUIMessage,
} from "@/types/configs/chatbot";
import { sanitizeChatInput, isChatSpam, getClientIP } from "@/lib/security";
import { positiveIntEnv } from "@/lib/env";
import { REEM_SYSTEM_PROMPT } from "@/data/main/chatbot-system-prompt";
import {
  anonymizeIP,
  isChatLoggingEnabled,
  shouldAnonymizeIP,
} from "@/lib/chatbot-logging";
import { prisma } from "@/lib/configs/prisma";
import { toGitHubErrorCode } from "@/lib/github/service";
import { portfolioTools } from "@/lib/mcp/portfolio-tools";
import { getEmbeddingModelId } from "@/lib/rag/embeddings";
import { searchKnowledge } from "@/lib/rag/search";
import {
  SEARCH_KNOWLEDGE_DESCRIPTION,
  SEARCH_KNOWLEDGE_TOOL_NAME,
} from "@/data/configs/rag";
import { SUPPORTED_LOCALES } from "@/data/configs/i18n";
import { HOME_SECTION_IDS } from "@/data/configs/search";
import {
  HIGHLIGHTABLE_PROJECT_TITLES,
  NAVIGABLE_HREFS,
  SITE_ACTION_DESCRIPTIONS,
  SITE_ACTION_NAMES,
  SITE_THEMES,
} from "@/data/configs/site-actions";
import type { SiteActionName } from "@/types/configs/site-actions";

// Streaming replies outlive the default function budget on slower models.
export const maxDuration = 30;

// Environment configuration with validation
const OPENAI_CHAT_MODEL = process.env.OPENAI_CHAT_MODEL;
const CHATBOT_ENABLED = process.env.CHATBOT_ENABLED === "true";

// Every limit below is enforced with a `>` comparison or a Zod `.max()`, both of
// which silently misbehave against `NaN` — see `positiveIntEnv` for what a typo'd
// value used to cost. A malformed value now falls back to the default and says so.
const chatbotConfig: ChatBotConfig = {
  maxMessagesPerSession: positiveIntEnv("CHATBOT_MAX_MESSAGES_PER_SESSION", 20),
  // Mirrors CHATBOT_CONFIG.INPUT_MAX_LENGTH, the hard cap on the chat input
  maxMessageLength: positiveIntEnv("CHATBOT_MAX_MESSAGE_LENGTH", 500),
  rateLimitPerMinute: positiveIntEnv("CHATBOT_RATE_LIMIT_PER_MINUTE", 10),
  rateLimitPerHour: positiveIntEnv("CHATBOT_RATE_LIMIT_PER_HOUR", 50),
  systemPrompt: REEM_SYSTEM_PROMPT,
};

// Said once per cold start rather than once per request: with the flag on but no
// model configured the route answers SERVICE_UNAVAILABLE to everyone, and that is
// indistinguishable from the chatbot being switched off on purpose.
if (CHATBOT_ENABLED && !OPENAI_CHAT_MODEL) {
  console.error(
    "[chatbot] CHATBOT_ENABLED is true but OPENAI_CHAT_MODEL is unset — every request will answer SERVICE_UNAVAILABLE.",
  );
}

/**
 * The conversation itself now lives on the client and arrives with every request,
 * so this schema only validates the envelope around it. `messages` is checked
 * structurally by `validateUIMessages` further down.
 */
const chatRequestSchema = z.object({
  // The session cap is deliberately *not* enforced here. Failing it inside the
  // envelope schema made a full conversation indistinguishable from a malformed
  // one, and both came back as INVALID_INPUT — see the check after parsing.
  messages: z.array(z.unknown()).min(1, "Conversation cannot be empty"),
  // Minted by the client and taken on trust, deliberately. It selects which
  // stored transcript this turn is appended to and nothing else: it is never
  // returned in a response, and it never reaches the model — the conversation
  // the model sees arrives in `messages`. So learning someone else's id means
  // already reading their browser storage, where the transcript itself sits
  // next to it. Binding it to a cookie would not change that, and the notice
  // documents it as local storage (`Privacy.cookies.chat`). The 128 bits of
  // randomness are what make it unguessable; keep them if the format changes.
  sessionId: z
    .string()
    .regex(/^session_[0-9]+_[a-f0-9]+$/, "Invalid session ID format")
    .optional(),
  context: z
    .object({
      page: z.string().max(200).optional(),
      userAgent: z.string().max(500).optional(),
      language: z.string().max(10).optional(),
    })
    .optional(),
  consentGiven: z.boolean().optional(),
});

/**
 * Ceiling on the request body, derived rather than picked so it follows the
 * limits above if they are reconfigured.
 *
 * Every turn a well-behaved client can send is bounded by one of two things: a
 * user turn by `maxMessageLength`, an assistant turn by `maxOutputTokens` (1024,
 * so roughly 4 KB of text). Allowing each of `maxMessagesPerSession` turns the
 * larger of the two, plus a little for the JSON around each message, leaves a
 * full legitimate conversation about half the budget.
 */
const MAX_ASSISTANT_TURN_CHARS = 4096;
const MAX_REQUEST_BODY_BYTES =
  chatbotConfig.maxMessagesPerSession *
    (Math.max(chatbotConfig.maxMessageLength, MAX_ASSISTANT_TURN_CHARS) + 512) +
  8 * 1024;

// In-memory rate limiting. Per-instance on Vercel, so treat it as a speed bump
// rather than a hard guarantee.
const rateLimits = new Map<string, ChatBotRateLimit>();

// Utility functions
function generateSessionId(): string {
  const rand = randomBytes(16).toString("hex"); // 32 hex chars
  return `session_${Date.now()}_${rand}`;
}

/**
 * Ids for the assistant turn. Without this the SDK leaves `responseMessage.id`
 * empty on the server and lets the client mint one, which is no good here —
 * it is the primary key the transcript is stored under.
 */
function generateMessageId(): string {
  const rand = randomBytes(12).toString("hex"); // 24 hex chars
  return `msg_${Date.now()}_${rand}`;
}

function isRateLimited(clientIP: string): boolean {
  const now = Date.now();
  const limit = rateLimits.get(clientIP);

  if (!limit) {
    rateLimits.set(clientIP, {
      minute: { count: 1, windowStart: now, lastRequest: now },
      hour: { count: 1, windowStart: now, lastRequest: now },
    });
    return false;
  }

  // Check minute window
  if (now - limit.minute.windowStart > 60000) {
    limit.minute = { count: 1, windowStart: now, lastRequest: now };
  } else {
    limit.minute.count++;
    limit.minute.lastRequest = now;
  }

  // Check hour window
  if (now - limit.hour.windowStart > 3600000) {
    limit.hour = { count: 1, windowStart: now, lastRequest: now };
  } else {
    limit.hour.count++;
    limit.hour.lastRequest = now;
  }

  return (
    limit.minute.count > chatbotConfig.rateLimitPerMinute ||
    limit.hour.count > chatbotConfig.rateLimitPerHour
  );
}

function getRetryAfterSeconds(clientIP: string): number {
  const limit = rateLimits.get(clientIP);
  if (!limit) return 60;

  const nextMinuteReset = limit.minute.windowStart + 60000;
  return Math.max(1, Math.ceil((nextMinuteReset - Date.now()) / 1000));
}

// Nothing evicts an entry for a full hour after its last request, so the map's
// size tracks distinct client IPs per hour. That is not a number this code gets
// to choose: a single IPv6 /64 supplies more addresses than the process can
// hold, so the ceiling — not the sweep — is what actually bounds memory.
const MAX_TRACKED_CLIENTS = 10_000;
const CLEANUP_INTERVAL_MS = 60_000;
const HOUR_MS = 3_600_000;

let lastCleanupAt = 0;

/**
 * Keeps `rateLimits` bounded. Replaces a `Math.random() < 0.1` coin flip, which
 * tied the sweep's timing to traffic volume and so ran least reliably per entry
 * exactly when entries were arriving fastest.
 *
 * Eviction order is the part that matters. Dropping an entry resets whoever is
 * dropped, so evicting least-recently-active first means a client that is
 * actively flooding is the last thing considered — it cannot clear its own
 * counter by filling the map with other keys.
 */
function pruneRateLimits(now: number): void {
  if (now - lastCleanupAt >= CLEANUP_INTERVAL_MS) {
    lastCleanupAt = now;
    for (const [ip, limit] of rateLimits.entries()) {
      if (now - limit.hour.lastRequest > HOUR_MS) {
        rateLimits.delete(ip);
      }
    }
  }

  if (rateLimits.size <= MAX_TRACKED_CLIENTS) return;

  // Cut back to 90% rather than to the ceiling, so the sort is paid once per
  // thousand new clients instead of on every request while at capacity.
  const byLeastRecent = [...rateLimits.entries()].sort(
    (a, b) => a[1].hour.lastRequest - b[1].hour.lastRequest,
  );
  let remaining = rateLimits.size - Math.floor(MAX_TRACKED_CLIENTS * 0.9);
  for (const [ip] of byLeastRecent) {
    if (remaining <= 0) break;
    rateLimits.delete(ip);
    remaining--;
  }
}

/**
 * Errors reach the client as a bare code so the UI can translate them. Provider
 * error text is deliberately dropped — it can contain account and model details.
 */
function errorResponse(
  code: ChatBotErrorCode,
  status: number,
  headers?: Record<string, string>,
): NextResponse {
  return new NextResponse(code, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8", ...headers },
  });
}

/**
 * Records why a turn failed, server-side only.
 *
 * The client receives a bare code and nothing else, which is what keeps provider
 * text out of the UI — but on its own that also means a bad `OPENAI_CHAT_MODEL`,
 * an expired key and a malformed payload are indistinguishable from the outside
 * and leave nothing behind to debug.
 *
 * What this must never record: message text, IP address, user agent, or the
 * session id. The privacy notice promises that nothing about an exchange stays
 * on the server once the reply has been sent unless the visitor consented to
 * storage, and these lines outlive the request. Correlate a report to a specific
 * request through Vercel's own `x-vercel-id` rather than minting an identifier
 * here. Anything added below must stay non-identifying: codes, counts, lengths.
 */
function diagnostic(
  level: "warn" | "error",
  stage: string,
  error?: unknown,
): void {
  let detail = "";
  if (error instanceof Error) {
    detail = ` — ${error.name}: ${error.message}`;
  } else if (error !== undefined) {
    detail = ` — ${String(error)}`;
  }

  // Capped: provider messages run long and occasionally quote the payload back.
  const line = `[chatbot] ${stage}${detail}`.slice(0, 500);

  if (level === "warn") console.warn(line);
  else console.error(line);
}

/**
 * Refuses the turn and says why. Every 400 below is a bare `INVALID_INPUT` to the
 * caller, so without a reason recorded here "the bot rejects everything" is an
 * unanswerable bug report — which is exactly how a malformed limit env var used
 * to present.
 */
function rejectInvalid(reason: string): NextResponse {
  diagnostic("warn", `rejected: ${reason}`);
  return errorResponse("INVALID_INPUT", 400);
}

// Declared as strings so it can be tested against an arbitrary `error.message`,
// but `satisfies` still holds every entry to the union — a code renamed in the
// type and not here stops compiling instead of silently never matching.
const CHATBOT_ERROR_CODES: readonly string[] = [
  "RATE_LIMIT_EXCEEDED",
  "QUOTA_EXCEEDED",
  "INVALID_INPUT",
  "SESSION_LIMIT_REACHED",
  "SERVICE_UNAVAILABLE",
  "TIMEOUT",
] satisfies readonly ChatBotErrorCode[];

/**
 * True when the error is just our own code coming back around.
 *
 * The SDK surfaces a failed stream to `onError` twice: once carrying the real
 * provider error, then again wrapping the bare string the first call returned.
 * Only the first tells you anything, so the second is dropped rather than
 * writing `Error: SERVICE_UNAVAILABLE` under every genuine diagnostic.
 */
function isAlreadyMappedCode(error: unknown): boolean {
  return error instanceof Error && CHATBOT_ERROR_CODES.includes(error.message);
}

function toErrorCode(error: unknown): ChatBotErrorCode {
  const message = error instanceof Error ? error.message.toLowerCase() : "";

  if (
    message.includes("rate limit") ||
    message.includes("quota") ||
    message.includes("429")
  ) {
    return "QUOTA_EXCEEDED";
  }

  if (message.includes("timeout") || message.includes("aborted")) {
    return "TIMEOUT";
  }

  return "SERVICE_UNAVAILABLE";
}

/**
 * Flattens a UI message's text parts into the plain string we store and moderate.
 * A reply that called tools carries one text part per step, hence the paragraph
 * break between parts.
 */
function extractText(message: ReemUIMessage): string {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("\n\n")
    .trim();
}

/**
 * Model calls per turn: up to two rounds of tool calls, then the answer. The
 * last step has tools switched off (see `prepareStep`), so a turn always ends
 * in text rather than in a tool call nobody reads.
 */
const MAX_STEPS = 3;

/**
 * The public MCP server's tools, run in-process rather than over HTTP: the
 * chat route has already rate-limited this request, and going through
 * `/api/mcp` would spend the visitor's budget there too. None take input, so
 * the model can choose which tool to run but not what it does.
 *
 * A GitHub failure becomes a bare code in the tool result, the same one the
 * MCP server returns, so Reem can say the data is unavailable instead of the
 * whole turn failing.
 */
const portfolioReadTools: ToolSet = Object.fromEntries(
  Object.entries(portfolioTools).map(([name, { description, load }]) => [
    name,
    tool({
      description,
      inputSchema: z.object({}),
      execute: async () => {
        try {
          return (await load()).data;
        } catch (error) {
          diagnostic("warn", `tool ${name} failed`, error);
          return { error: toGitHubErrorCode(error) };
        }
      },
    }),
  ]),
);

/**
 * Every input is one value from a fixed list, so the model can pick a page or
 * a setting but never name a URL. A call outside the list fails validation
 * here and never reaches the browser.
 */
const siteActionInputs: Record<SiteActionName, z.ZodType> = {
  navigate: z.object({ href: z.enum(NAVIGABLE_HREFS) }),
  scroll_to_section: z.object({ section: z.enum(HOME_SECTION_IDS) }),
  set_theme: z.object({ theme: z.enum(SITE_THEMES) }),
  set_language: z.object({ locale: z.enum(SUPPORTED_LOCALES) }),
  highlight_project: z.object({ title: z.enum(HIGHLIGHTABLE_PROJECT_TITLES) }),
};

/**
 * Site actions are acknowledged here and carried out by the browser, which
 * runs each one as its tool call streams in (`hooks/use-chatbot.ts`). The
 * client-side tools pattern would need a second request carrying the result,
 * which this route refuses (the last turn must be the user's) and which would
 * spend the visitor's rate limit and message cap twice per turn.
 */
const siteActionTools: ToolSet = Object.fromEntries(
  SITE_ACTION_NAMES.map((name) => [
    name,
    tool({
      description: SITE_ACTION_DESCRIPTIONS[name],
      inputSchema: siteActionInputs[name],
      execute: async () => ({ ok: true }),
    }),
  ]),
);

/**
 * Retrieval over blog posts, `data/` and the notes in `data/knowledge`
 * (lib/rag). The only tool here that takes free text, capped like a chat
 * message. Registered only when an embedding model is configured.
 */
const knowledgeTools: ToolSet = getEmbeddingModelId()
  ? {
      [SEARCH_KNOWLEDGE_TOOL_NAME]: tool({
        description: SEARCH_KNOWLEDGE_DESCRIPTION,
        inputSchema: z.object({ query: z.string().trim().min(2).max(200) }),
        execute: async ({ query }) => {
          try {
            return { results: await searchKnowledge(query) };
          } catch (error) {
            diagnostic("warn", `tool ${SEARCH_KNOWLEDGE_TOOL_NAME} failed`, error);
            return { error: "SEARCH_UNAVAILABLE" };
          }
        },
      }),
    }
  : {};

const reemTools: ToolSet = {
  ...portfolioReadTools,
  ...knowledgeTools,
  ...siteActionTools,
};

/**
 * Log chat session and messages to database (if logging is enabled AND user consented)
 */
async function logChatToDB(
  sessionId: string,
  clientIP: string,
  userMessage: ReemUIMessage,
  assistantMessage: ReemUIMessage,
  // Server clock, both of them: the stamps in the messages' metadata are on the
  // browser's clock and can be anything a client chooses to send.
  times: { questionAt: number; replyAt: number },
  context: ChatBotRequestContext | undefined,
  consentGiven: boolean,
): Promise<void> {
  if (!isChatLoggingEnabled()) {
    return; // Logging disabled
  }

  // GDPR Compliance: If user declined consent, don't save ANY data
  if (!consentGiven) {
    return; // No logging without consent - ephemeral chat only
  }

  try {
    // User consented - collect data with privacy protections
    const ipToStore = shouldAnonymizeIP() ? anonymizeIP(clientIP) : clientIP;

    // Check if session exists
    const existingSession = await prisma.chatSession.findUnique({
      where: { id: sessionId },
    });

    if (!existingSession) {
      // Create new session
      await prisma.chatSession.create({
        data: {
          id: sessionId,
          ipAddress: ipToStore,
          ipCountry: null,
          ipCity: null,
          userAgent: context?.userAgent || null,
          language: context?.language || null,
          consentGiven: true,
          consentTimestamp: new Date(),
          totalMessages: 2, // User + assistant message
        },
      });
    } else {
      // Consent is deliberately not touched here. Everything above this point
      // has already returned unless `consentGiven` is true, so a stored session
      // can only ever have been created with it set — code that flipped a
      // stored `false` to `true` would read like consent laundering while being
      // unreachable. Incremented rather than recomputed from the row we just
      // read, so two turns racing cannot lose one another's count.
      await prisma.chatSession.update({
        where: { id: sessionId },
        data: {
          lastActivityAt: new Date(),
          totalMessages: { increment: 2 },
        },
      });
    }

    // Log this turn's two messages. Message IDs are generated on the client and
    // the whole history is replayed on every request, so a retry can re-present
    // an ID that is already stored — skipDuplicates keeps that from throwing.
    await prisma.chatMessage.createMany({
      data: [
        {
          id: userMessage.id,
          sessionId,
          role: "user",
          content: extractText(userMessage),
          timestamp: new Date(times.questionAt),
          status: "sent",
          pageContext: context?.page || null,
          errorDetails: null,
        },
        {
          id: assistantMessage.id,
          sessionId,
          role: "assistant",
          content: extractText(assistantMessage),
          timestamp: new Date(times.replyAt),
          status: "sent",
          pageContext: context?.page || null,
          errorDetails: null,
        },
      ],
      skipDuplicates: true,
    });
  } catch (error) {
    // Name only: a Prisma error can quote the offending row back, and the row
    // here is the visitor's message. Never throw — losing the transcript must
    // not cost the user their reply.
    diagnostic(
      "error",
      `persisting the transcript failed (${
        error instanceof Error ? error.name : "unknown error"
      })`,
    );
  }
}

// API Routes
export async function POST(request: NextRequest): Promise<Response> {
  // Server clock at arrival. The logged question time comes from here, not from
  // the browser's stamp, so both logged turns share one clock.
  const receivedAt = Date.now();

  // Check if chatbot is enabled
  if (!CHATBOT_ENABLED || !OPENAI_CHAT_MODEL) {
    return errorResponse("SERVICE_UNAVAILABLE", 503);
  }

  // Another site's page must not be able to drive this from its visitors'
  // browsers: each forged turn costs model tokens on our key, and its
  // `consentGiven: true` would be stored as consent the visitor never gave.
  // Browsers mark cross-site requests with Sec-Fetch-Site and Origin; a client
  // that sends neither isn't a browser acting for someone else, so the rate
  // limiter handles it. Checked first so forged requests don't use up the
  // visitor's own allowance.
  const fetchSite = request.headers.get("sec-fetch-site");
  const origin = request.headers.get("origin");
  if (
    (fetchSite && fetchSite !== "same-origin") ||
    (origin &&
      origin !== `${request.nextUrl.protocol}//${request.headers.get("host")}`)
  ) {
    diagnostic(
      "warn",
      `rejected: cross-site request (sec-fetch-site=${fetchSite ?? "absent"})`,
    );
    return errorResponse("INVALID_INPUT", 403);
  }

  // Get client IP and check rate limiting
  const clientIP = getClientIP(request);

  if (isRateLimited(clientIP)) {
    return errorResponse("RATE_LIMIT_EXCEEDED", 429, {
      "Retry-After": String(getRetryAfterSeconds(clientIP)),
    });
  }

  // Deterministic, and after the check above so a request cannot prune its way
  // out of its own limit.
  pruneRateLimits(Date.now());

  // The media type itself, not a substring: `text/plain; x=application/json`
  // passed an `includes` test while still counting as CORS-safelisted, so a
  // cross-site page could post it without a preflight. `application/json` is
  // not safelisted, so requiring it exactly forces one.
  const mediaType = request.headers
    .get("content-type")
    ?.split(";")[0]
    ?.trim()
    .toLowerCase();
  if (mediaType !== "application/json") {
    return rejectInvalid("content-type is not application/json");
  }

  // Bounds the payload before anything parses or forwards it. Only the final
  // turn is length-checked further down, so without this a caller can park
  // megabytes of "history" in the earlier turns and have every byte relayed to
  // the model on our key — the per-IP limiter does not contain that, because a
  // third-party page can drive the requests from its own visitors' addresses.
  // `experimental.serverActions.bodySizeLimit` in next.config.ts does not cover
  // this route: it applies to Server Actions, not route handlers.
  const declaredBytes = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredBytes) && declaredBytes > MAX_REQUEST_BODY_BYTES) {
    return rejectInvalid(
      `content-length ${declaredBytes} exceeds cap ${MAX_REQUEST_BODY_BYTES}`,
    );
  }

  // Re-checked against the body actually received: the header is caller-supplied
  // and may be absent or wrong.
  const rawBody = await request.text().catch(() => null);
  if (rawBody === null) {
    return rejectInvalid("request body could not be read");
  }
  if (rawBody.length > MAX_REQUEST_BODY_BYTES) {
    return rejectInvalid(
      `request body ${rawBody.length} bytes exceeds cap ${MAX_REQUEST_BODY_BYTES}`,
    );
  }

  // Parse and validate the request envelope
  const parsed = chatRequestSchema.safeParse(
    ((): unknown => {
      try {
        return JSON.parse(rawBody);
      } catch {
        return null;
      }
    })(),
  );
  if (!parsed.success) {
    // Zod issue paths and messages are our own strings and carry no user text.
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "(root)"}: ${issue.message}`)
      .join("; ");
    return rejectInvalid(`request envelope failed validation — ${issues}`);
  }

  // Before the structural walk below, so an oversized payload is refused without
  // being parsed. This is its own code because the user-facing consequence is
  // different from every other 400: the client replays the whole conversation
  // from local storage on each turn, so a full one stays full and "please
  // rephrase" would loop forever. The answer is a new chat, and only a distinct
  // code lets the UI say so.
  if (parsed.data.messages.length > chatbotConfig.maxMessagesPerSession) {
    diagnostic(
      "warn",
      `rejected: conversation has ${parsed.data.messages.length} messages, cap is ${chatbotConfig.maxMessagesPerSession}`,
    );
    return errorResponse("SESSION_LIMIT_REACHED", 409);
  }

  const { sessionId = generateSessionId(), context, consentGiven } = parsed.data;

  // Structurally validate the client-supplied conversation
  let uiMessages: ReemUIMessage[];
  try {
    uiMessages = await validateUIMessages<ReemUIMessage>({
      messages: parsed.data.messages,
    });
  } catch (error) {
    // Name only, deliberately: this error is derived from the message parts
    // themselves, so its text can quote the conversation back at us.
    return rejectInvalid(
      `conversation failed structural validation (${
        error instanceof Error ? error.name : "unknown error"
      })`,
    );
  }

  // The client owns the history now, so a forged system turn would be a direct
  // route around REEM_SYSTEM_PROMPT. The system prompt is set server-side only.
  if (uiMessages.some((message) => message.role === "system")) {
    return rejectInvalid("client supplied a system turn");
  }

  const lastMessage = uiMessages[uiMessages.length - 1];
  if (!lastMessage || lastMessage.role !== "user") {
    return rejectInvalid("last message is not a user turn");
  }

  // Moderate the turn the user actually just typed. Split apart so the logs say
  // which rule fired — "too long" and "looks like spam" need different fixes.
  const rawText = extractText(lastMessage);
  if (!rawText) {
    return rejectInvalid("last user turn carries no text");
  }
  if (rawText.length > chatbotConfig.maxMessageLength) {
    return rejectInvalid(
      `message length ${rawText.length} exceeds limit ${chatbotConfig.maxMessageLength}`,
    );
  }
  if (isChatSpam(rawText)) {
    return rejectInvalid(`message classified as spam (length ${rawText.length})`);
  }

  const sanitizedText = sanitizeChatInput(rawText);
  if (!sanitizedText) {
    return rejectInvalid("message was empty after sanitisation");
  }

  // Feed the model the sanitized text rather than the raw client string
  const sanitizedLastMessage: ReemUIMessage = {
    ...lastMessage,
    parts: [{ type: "text", text: sanitizedText }],
  };
  // Earlier turns come from the client too, so they're rebuilt from their text
  // alone and held to the same rules as the turn just typed. Tool results,
  // files and reasoning parts never reach the model (it would be reading data
  // it has no reason to trust as tool output; Reem re-runs a tool when a later
  // question needs it). Invisible carriers are stripped, and each turn is cut
  // to what a real client could have produced: a typed message, or one reply
  // of at most `maxOutputTokens`. Cut rather than rejected, because the client
  // replays this history on every turn, and a rejection would lock the visitor
  // out of their own conversation.
  //
  // This bounds a forged history but can't tell it apart from a real one: a
  // caller can still write "assistant" turns. Telling them apart would need
  // signed assistant turns or a server-side transcript.
  const earlierTurns: ReemUIMessage[] = uiMessages
    .slice(0, -1)
    .flatMap((message) => {
      const cap =
        message.role === "assistant"
          ? MAX_ASSISTANT_TURN_CHARS
          : chatbotConfig.maxMessageLength;
      const text = sanitizeChatInput(extractText(message).slice(0, cap));
      return text
        ? [{ id: message.id, role: message.role, parts: [{ type: "text", text }] }]
        : [];
    });
  const conversation = [...earlierTurns, sanitizedLastMessage];

  const result = streamText({
    model: openai(OPENAI_CHAT_MODEL),
    system: chatbotConfig.systemPrompt,
    messages: await convertToModelMessages(conversation),
    tools: reemTools,
    stopWhen: isStepCount(MAX_STEPS),
    prepareStep: ({ stepNumber }) =>
      stepNumber === MAX_STEPS - 1 ? { toolChoice: "none" } : undefined,
    // Per step, so a turn with tool calls can produce more than this in total;
    // MAX_REQUEST_BODY_BYTES leaves room for that.
    maxOutputTokens: 1024,
    abortSignal: request.signal,
    experimental_transform: smoothStream({ chunking: "word" }),
    // `store: false` opts the request out of OpenAI-side response retention.
    // The Responses API defaults it to true and the SDK omits the field unless
    // it is set here, so this is load-bearing: the privacy notice promises it.
    providerOptions: { openai: { store: false } },
  });

  // The transcript shows the question at the browser's clock, so the reply is
  // stamped on that clock too: the question's time plus how long the server
  // took to start answering. A server-clock stamp could read earlier than the
  // question whenever the visitor's clock runs ahead. Without a usable browser
  // stamp, the server clock is all there is.
  const questionAt = lastMessage.metadata?.createdAt;
  const hasQuestionStamp =
    typeof questionAt === "number" && Number.isFinite(questionAt);
  let replyStartedAt = receivedAt;

  return result.toUIMessageStreamResponse<ReemUIMessage>({
    originalMessages: conversation,
    generateMessageId,
    messageMetadata: ({ part }) => {
      if (part.type !== "start") return undefined;
      replyStartedAt = Date.now();
      return {
        createdAt: hasQuestionStamp
          ? questionAt + (replyStartedAt - receivedAt)
          : replyStartedAt,
      };
    },
    onFinish: ({ responseMessage, isAborted }) => {
      // `isAborted` alone is not enough. It only turns true when the SDK's abort
      // chunk travels the whole pipeline, and a client disconnect does not do
      // that — it cancels the stream, and the cancel path reaches this callback
      // with the flag still false. That is how pressing "stop" used to persist an
      // empty assistant turn. `request.signal` is what is actually set then.
      if (isAborted || request.signal.aborted) return;

      // Nothing worth keeping, and a blank turn in the transcript reads as a
      // failure that never happened.
      if (!extractText(responseMessage)) return;

      // Handed to `after()` rather than left as a bare floating promise. The
      // SDK calls this from the stream's flush, so the response closes as soon
      // as this returns — a detached write is then racing a serverless freeze
      // and the transcript disappears with no error anywhere. `after()` makes
      // the platform hold the instance open until the write settles. The
      // promise is started here rather than inside a callback so the write
      // overlaps the response close instead of queueing behind it;
      // `logChatToDB` swallows its own failures, so it never rejects.
      after(
        logChatToDB(
          sessionId,
          clientIP,
          sanitizedLastMessage,
          responseMessage,
          { questionAt: receivedAt, replyAt: replyStartedAt },
          context,
          consentGiven ?? false,
        ),
      );
    },
    // `toErrorCode` collapses everything into one of five codes for the client;
    // this is the only place the original error is still available, so it gets
    // recorded before being thrown away.
    onError: (error) => {
      const code = toErrorCode(error);
      if (!isAlreadyMappedCode(error)) {
        diagnostic(
          "error",
          `stream failed as ${code} (model=${OPENAI_CHAT_MODEL})`,
          error,
        );
      }
      return code;
    },
  });
}

/**
 * Availability probe. Deliberately exposes nothing about the assistant itself:
 * the prompt's facts and policy stay server-side, so this cannot be used to
 * enumerate services or behaviour without talking to Reem.
 */
export function GET(): NextResponse<{
  status: string;
  config: Partial<ChatBotConfig>;
}> {
  return NextResponse.json({
    status: CHATBOT_ENABLED ? "available" : "disabled",
    config: {
      maxMessageLength: chatbotConfig.maxMessageLength,
      maxMessagesPerSession: chatbotConfig.maxMessagesPerSession,
    },
  });
}
