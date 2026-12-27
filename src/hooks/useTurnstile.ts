import { useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

export type ContactStatus = { kind: 'idle' | 'sending' | 'sent' | 'error'; message: string };

type TurnstileApi = {
  render: (container: HTMLElement, options: {
    sitekey: string;
    size: 'normal' | 'flexible' | 'compact';
    callback: (token: string) => void;
    'expired-callback': () => void;
    'error-callback': () => void;
  }) => string;
  remove: (widgetId: string) => void;
  reset: (widgetId: string) => void;
};

declare global {
  interface Window { turnstile?: TurnstileApi }
}

export function useTurnstile(
  siteKey: string | undefined,
  spamError: string,
  setStatus: Dispatch<SetStateAction<ContactStatus>>,
) {
  const [token, setToken] = useState('');
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);

  useEffect(() => {
    if (!siteKey) return;
    const render = () => {
      if (!window.turnstile || !widgetRef.current || widgetId.current) return;
      widgetId.current = window.turnstile.render(widgetRef.current, {
        sitekey: siteKey,
        size: 'flexible',
        callback: (value) => { setToken(value); setStatus({ kind: 'idle', message: '' }); },
        'expired-callback': () => setToken(''),
        'error-callback': () => { setToken(''); setStatus({ kind: 'error', message: spamError }); },
      });
    };
    const onError = () => setStatus({ kind: 'error', message: spamError });
    let script = document.querySelector<HTMLScriptElement>('script[data-turnstile-script]');
    if (!window.turnstile && !script) {
      script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.dataset.turnstileScript = 'true';
      document.head.append(script);
    }
    script?.addEventListener('load', render);
    script?.addEventListener('error', onError);
    render();
    return () => {
      script?.removeEventListener('load', render);
      script?.removeEventListener('error', onError);
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [siteKey, spamError, setStatus]);

  const resetTurnstile = () => {
    if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    setToken('');
  };

  return { token, setToken, widgetRef, resetTurnstile };
}
