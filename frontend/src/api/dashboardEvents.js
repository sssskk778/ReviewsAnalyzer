import { expireSession, getAccessToken } from './auth.js';

function waitForRetry(delay, signal) {
  return new Promise(resolve => {
    if (signal.aborted) {
      resolve();
      return;
    }
    function finish() {
      clearTimeout(timer);
      signal.removeEventListener('abort', finish);
      resolve();
    }
    const timer = setTimeout(finish, delay);
    signal.addEventListener('abort', finish, { once: true });
  });
}

function readEvent(frame) {
  let type;
  const data = [];
  for (const line of frame.split(/\r?\n/)) {
    if (line.startsWith('event:')) type = line.slice(6).trim();
    if (line.startsWith('data:')) data.push(line.slice(5).replace(/^ /, ''));
  }
  if (type !== 'analysis-changed' && type !== 'notifications-changed') return null;
  try {
    return { type, data: JSON.parse(data.join('\n')) };
  } catch {
    return null;
  }
}

async function consumeEvents(body, receive, touch) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let leftover = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return;
      touch();
      const frames = (leftover + decoder.decode(value, { stream: true })).split(/\r?\n\r?\n/);
      leftover = frames.pop();
      for (const frame of frames) {
        const event = readEvent(frame);
        if (event) receive(event);
      }
    }
  } finally {
    reader.releaseLock();
  }
}

export async function connectDashboardEvents(signal, receive) {
  let retryDelay = 1000;
  while (!signal.aborted) {
    const watchdog = new AbortController();
    let timer;

    function touch() {
      clearTimeout(timer);
      timer = setTimeout(() => watchdog.abort(), 45_000);
    }

    try {
      const token = await getAccessToken();
      if (!token || signal.aborted) return;
      touch();
      const response = await fetch(`${import.meta.env.BASE_URL}api/events`, {
        headers: { Accept: 'text/event-stream', Authorization: `Bearer ${token}` },
        signal: AbortSignal.any([signal, watchdog.signal]),
      });
      if (response.status === 401) {
        await response.body?.cancel();
        expireSession();
        return;
      }
      if (!response.ok || !response.body || !response.headers.get('Content-Type')?.startsWith('text/event-stream')) {
        await response.body?.cancel();
        throw new Error('Поток событий недоступен.');
      }

      retryDelay = 1000;
      receive({ type: 'connected' });
      await consumeEvents(response.body, receive, touch);
    } catch {
      if (signal.aborted) return;
    } finally {
      clearTimeout(timer);
    }

    await waitForRetry(retryDelay, signal);
    retryDelay = Math.min(retryDelay * 2, 15_000);
  }
}