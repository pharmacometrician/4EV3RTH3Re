import Anthropic from '@anthropic-ai/sdk';
import type { Handler } from '@netlify/functions';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }

  let body: { system: string; messages: Anthropic.MessageParam[] };
  try {
    body = JSON.parse(event.body ?? '{}');
  } catch {
    return { statusCode: 400, body: 'Invalid JSON' };
  }

  const { system, messages } = body;
  if (!system || !messages) {
    return { statusCode: 400, body: 'Missing system or messages' };
  }

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 4096,
      system,
      messages,
    });

    const block = response.content[0];
    if (block.type !== 'text') {
      return { statusCode: 500, body: 'Unexpected response block type' };
    }

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: block.text }),
    };
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    return { statusCode: 500, body: JSON.stringify({ error: message }) };
  }
};
