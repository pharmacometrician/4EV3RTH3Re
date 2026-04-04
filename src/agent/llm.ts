import Anthropic from '@anthropic-ai/sdk';
import type { MessageParam } from '@anthropic-ai/sdk/resources/messages';

// In production (Netlify), requests go through the serverless proxy — key stays server-side.
// In development, call Anthropic directly using the local env var.
const IS_PROD = import.meta.env.PROD;
const PROXY_URL = '/.netlify/functions/generate';

async function callViaProxy(system: string, messages: MessageParam[]): Promise<string> {
  const response = await fetch(PROXY_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system, messages }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`LLM proxy error ${response.status}: ${text}`);
  }

  const data = await response.json() as { text?: string; error?: string };
  if (data.error) throw new Error(data.error);
  if (!data.text) throw new Error('Empty response from LLM proxy');
  return data.text;
}

async function callDirect(system: string, messages: MessageParam[]): Promise<string> {
  const client = new Anthropic({
    apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
    dangerouslyAllowBrowser: true,
  });

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 4096,
    system,
    messages,
  });

  const block = response.content[0];
  if (block.type !== 'text') throw new Error('Unexpected response block type');
  return block.text;
}

export async function callLLM(system: string, messages: MessageParam[]): Promise<string> {
  return IS_PROD ? callViaProxy(system, messages) : callDirect(system, messages);
}
