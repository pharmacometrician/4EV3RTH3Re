import type { MessageParam } from '@anthropic-ai/sdk/resources/messages';

// In development, Vite proxies /.netlify/functions/* to the local Netlify CLI dev server.
// In production, requests go to the Netlify serverless function — key never reaches the browser.
const PROXY_URL = '/.netlify/functions/generate';

export async function callLLM(system: string, messages: MessageParam[]): Promise<string> {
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
