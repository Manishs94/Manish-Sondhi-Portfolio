// Server-only helper shared by api/chat.ts (Vercel) and src/dev-server.ts (local).

interface StreamingResponse {
  headersSent: boolean;
  status(code: number): StreamingResponse;
  setHeader(name: string, value: string): unknown;
  json(body: unknown): unknown;
  write(chunk: string): unknown;
  end(): unknown;
  flushHeaders?: () => void;
}

/**
 * Streams model text to the client as plain text. Headers are sent with the first fragment, so a
 * failure before any text still returns a JSON error with `fallback: true`, which tells the browser
 * to answer from its built-in responder. A failure mid-answer ends the stream with a short notice.
 */
export async function pipeChatStream(
  res: StreamingResponse,
  run: (onText: (text: string) => void) => Promise<void>,
  statusFor: (error: unknown) => number
): Promise<void> {
  let started = false;
  const onText = (text: string) => {
    if (!started) {
      started = true;
      res.status(200);
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();
    }
    res.write(text);
  };

  try {
    await run(onText);
    res.end();
  } catch (error) {
    console.error('Chat API error:', error);
    if (!started && !res.headersSent) {
      res.status(statusFor(error)).json({ error: 'AI response unavailable', fallback: true });
      return;
    }
    res.write('\n\n(The answer was cut off. Please try asking again.)');
    res.end();
  }
}
