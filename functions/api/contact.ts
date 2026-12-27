interface Env {
  TURNSTILE_SECRET_KEY: string;
  TELEGRAM_BOT_TOKEN: string;
  TELEGRAM_CHAT_ID: string;
}

interface TurnstileResponse {
  success?: boolean;
}

interface TelegramResponse {
  ok?: boolean;
}

const json = (body: { ok: boolean; message?: string }, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function onRequestPost({ request, env }: { request: Request; env: Env }): Promise<Response> {
  const contentType = request.headers.get('content-type') ?? '';
  const contentLength = Number(request.headers.get('content-length') ?? 0);
  if (!contentType.includes('application/json')) return json({ ok: false, message: 'Send the form as JSON.' }, 415);
  if (contentLength > 12_000) return json({ ok: false, message: 'The message is too large.' }, 413);

  let payload: unknown;
  try {
    if (!request.body) return json({ ok: false, message: 'The form data could not be read.' }, 400);
    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 12_000) {
        await reader.cancel();
        return json({ ok: false, message: 'The message is too large.' }, 413);
      }
      chunks.push(value);
    }
    const body = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const rawBody = new TextDecoder().decode(body);
    payload = JSON.parse(rawBody);
  } catch {
    return json({ ok: false, message: 'The form data could not be read.' }, 400);
  }

  if (!payload || typeof payload !== 'object') return json({ ok: false, message: 'Check the form and try again.' }, 400);
  const { reachability, message, turnstileToken } = payload as Record<string, unknown>;
  if (typeof reachability !== 'string' || typeof message !== 'string' || typeof turnstileToken !== 'string') {
    return json({ ok: false, message: 'Check the form and try again.' }, 400);
  }

  const cleanReachability = reachability.trim();
  const cleanMessage = message.trim();
  if (cleanReachability.length < 1 || cleanReachability.length > 200) {
    return json({ ok: false, message: 'Enter how to reach you using 1 to 200 characters.' }, 400);
  }
  if (cleanMessage.length < 1 || cleanMessage.length > 2000) {
    return json({ ok: false, message: 'Keep your message between 1 and 2000 characters.' }, 400);
  }
  if (turnstileToken.length < 1 || turnstileToken.length > 2048) {
    return json({ ok: false, message: 'Complete the spam check and try again.' }, 400);
  }
  if (!env.TURNSTILE_SECRET_KEY || !env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    return json({ ok: false, message: 'Message delivery is not configured yet.' }, 503);
  }

  let turnstile: TurnstileResponse;
  try {
    const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: env.TURNSTILE_SECRET_KEY,
        response: turnstileToken,
        ...(request.headers.get('CF-Connecting-IP') ? { remoteip: request.headers.get('CF-Connecting-IP') } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    }).then(async (response) => {
      if (!response.ok) throw new Error('Turnstile unavailable');
      return await response.json() as TurnstileResponse;
    });
    turnstile = verification;
  } catch {
    return json({ ok: false, message: 'Spam protection could not be checked. Please try again.' }, 502);
  }
  if (turnstile.success !== true) return json({ ok: false, message: 'Spam check failed or expired. Please try again.' }, 400);

  try {
    const telegram = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: env.TELEGRAM_CHAT_ID,
        text: `How to reach sender: ${cleanReachability}\n\nMessage:\n${cleanMessage}`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const result = telegram.ok ? await telegram.json() as TelegramResponse : { ok: false };
    if (!result.ok) return json({ ok: false, message: 'Message delivery failed. Please try again later.' }, 502);
  } catch {
    return json({ ok: false, message: 'Message delivery failed. Please try again later.' }, 502);
  }

  return json({ ok: true });
}
