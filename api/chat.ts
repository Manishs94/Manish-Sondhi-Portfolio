import { aiService, AIUnavailableError } from '../src/lib/ai-service.js';
import { pipeChatStream } from '../src/lib/chat-stream.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message, history = [] } = (req.body || {}) as {
    message?: unknown;
    history?: unknown;
  };

  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Missing or invalid "message" field' });
  }

  const oidcToken = req.headers?.['x-vercel-oidc-token'];
  await pipeChatStream(res, (onText) =>
    aiService.streamResponse(
      message.trim(),
      Array.isArray(history) ? history : [],
      onText,
      typeof oidcToken === 'string' ? oidcToken : undefined
    ),
    (error) => (error instanceof AIUnavailableError ? 503 : 502)
  );
}
