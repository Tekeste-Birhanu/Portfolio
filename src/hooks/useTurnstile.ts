import { useEffect, useRef, useState } from 'react';

export type ContactStatus = { kind: 'idle' | 'sending' | 'sent' | 'error'; message: string };
export type TurnstilePhase = 'loading' | 'ready' | 'verified' | 'error' | 'unconfigured';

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
) {
  const [token, setToken] = useState('');
  const [phase, setPhase] = useState<TurnstilePhase>(siteKey ? 'loading' : 'unconfigured');
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);

  useEffect(() => {
    if (!siteKey) return;
    const render = () => {
      if (!window.turnstile || !widgetRef.current || widgetId.current) return;
      setPhase('ready');
      widgetId.current = window.turnstile.render(widgetRef.current, {
        sitekey: siteKey,
        size: 'flexible',
        callback: (value) => { setToken(value); setPhase('verified'); },
        'expired-callback': () => { setToken(''); setPhase('ready'); },
        'error-callback': () => { setToken(''); setPhase('error'); },
      });
    };
    const onError = () => setPhase('error');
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
  }, [siteKey]);

  const resetTurnstile = () => {
    if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    setToken('');
    setPhase(siteKey ? 'ready' : 'unconfigured');
  };

  return { token, widgetRef, resetTurnstile, phase };
}
