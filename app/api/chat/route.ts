import { streamText } from 'ai';
import { groq } from '@ai-sdk/groq';
import { google } from '@ai-sdk/google';
import { openai } from '@ai-sdk/openai';
import { tools } from '../../../lib/ai/tools';

export const maxDuration = 30;

/**
 * Normalise content: the Vercel AI SDK can wrap multipart arrays inside
 * a text part — { type:'text', text: [...] }. Unwrap those back to a flat array.
 */
function normaliseContent(content: any): any {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return content;
  const parts: any[] = [];
  for (const part of content) {
    if (part.type === 'text' && Array.isArray(part.text)) {
      parts.push(...part.text);
    } else {
      parts.push(part);
    }
  }
  return parts;
}

/**
 * Strip a UI message down to a clean CoreMessage (only role + content).
 * Removes id, toolInvocations, parts, and any other UI-only fields that
 * the AI SDK's schema validator will reject.
 */
function toCoreMessage(msg: any): any {
  const content = normaliseContent(msg.content);
  // For user messages with array content: keep only text/image parts
  if (msg.role === 'user' && Array.isArray(content)) {
    const cleanParts = content.map((part: any) => {
      if (part.type === 'text') return { type: 'text', text: part.text };
      if (part.type === 'image') return { type: 'image', image: part.image, mimeType: part.mimeType };
      return null;
    }).filter(Boolean);
    return { role: msg.role, content: cleanParts.length ? cleanParts : '[Image attached]' };
  }
  // For user messages with string content
  if (msg.role === 'user') {
    return { role: 'user', content: typeof content === 'string' ? content : '[Message]' };
  }
  // For assistant messages: keep content as string only (strip tool call arrays)
  if (msg.role === 'assistant') {
    const text = typeof content === 'string'
      ? content
      : Array.isArray(content)
        ? content.filter((p: any) => p.type === 'text').map((p: any) => p.text).join('') || ''
        : '';
    return { role: 'assistant', content: text };
  }
  return { role: msg.role, content: typeof content === 'string' ? content : '' };
}

/**
 * Convert message history to plain text-only (for passing as history context).
 * Replaces image parts with placeholders so old base64 data isn't re-sent.
 */
function flattenToText(messages: any[]): any[] {
  return messages.map((msg: any) => {
    const core = toCoreMessage(msg);
    // For user messages that still have array content, collapse to string
    if (core.role === 'user' && Array.isArray(core.content)) {
      const text = core.content
        .map((part: any) => {
          if (part.type === 'text') return part.text;
          if (part.type === 'image') return '[Image attached]';
          return '';
        })
        .filter(Boolean)
        .join('\n')
        .trim();
      return { role: 'user', content: text || '[Image attached]' };
    }
    return core;
  });
}

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();
    const lastMessage = messages[messages.length - 1];

    // Produce a clean CoreMessage from the last message
    const normalisedLast = toCoreMessage(lastMessage);

    // Check if the most recent user message contains an image
    const hasImage =
      Array.isArray(normalisedLast?.content) &&
      normalisedLast.content.some(
        (part: any) => part.type === 'image' || part.type === 'image_url'
      );

    if (hasImage) {
      // ── VISION PATH ──────────────────────────────────────────
      // Flatten older history to text so image binary stays minimal.
      // Only the last (current) message keeps its full multipart content.
      const historyFlat = flattenToText(messages.slice(0, -1));

      const result = streamText({
        model: groq('meta-llama/llama-4-scout-17b-16e-instruct'),
        messages: [...historyFlat, normalisedLast],
        system: `You are Glass-AI, a friendly and highly capable AI assistant with vision capabilities.\nCarefully analyze any images provided and give a clear, detailed, and helpful response.\nIf the user asks a question about the image, answer it directly and thoroughly.`,
      });

      return result.toDataStreamResponse();
    }

    // ── RAG TEXT PATH ─────────────────────────────────────────
    // Flatten all messages — no image binary data should reach the text model.
    const flatMessages = flattenToText(messages);

    const result = streamText({
      model: groq('llama-3.1-8b-instant'),
      messages: flatMessages,
      tools,
      maxSteps: 5,
      system: `You are Glass-AI, a helpful AI assistant.
You have access to a knowledge base of uploaded documents.

CRITICAL RULES FOR TOOL CALLING:
1. ONLY call the "getInformation" tool when the user's query specifically refers to uploaded documents, files, PDFs, or localized context (e.g. "my resume", "the contract", "Rishi's details", "uploaded PDF", etc.).
2. Do NOT call the "getInformation" tool for general knowledge (e.g. "Who is the Prime Minister of India?", history, geography), programming, coding, math, greetings, or common conversations. Answer these directly from your own training data.
3. Use the "createPoll" tool ONLY when the user explicitly asks to create a poll.`,
      onError: (err) => {
        console.error('[Glass-AI] streamText error:', JSON.stringify(err, Object.getOwnPropertyNames(err as any)));
      },
    });

    return result.toDataStreamResponse();
  } catch (error: any) {
    console.error('[Glass-AI] Chat API Error:', error?.message || error);
    return new Response(
      JSON.stringify({ error: error?.message ?? 'An unexpected error occurred.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
