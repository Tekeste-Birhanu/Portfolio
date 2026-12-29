import { useState } from 'react';
import type { FormEvent } from 'react';
import { logoPath, portfolioData } from '../../data/portfolio';
import { SiteFooter } from '../layout/SiteFooter';
import { Button } from '../ui/Button';
import { ContactLabel } from './ContactLabel';
import { useTurnstile } from '../../hooks/useTurnstile';
import type { ContactStatus } from '../../hooks/useTurnstile';

export function Contact() {
  const { contact } = portfolioData;
  const { form: copy } = contact;
  const [status, setStatus] = useState<ContactStatus>({ kind: 'idle', message: '' });
  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  const { token, widgetRef, resetTurnstile, phase: turnstilePhase } = useTurnstile(siteKey);
  const turnstileMessage = {
    loading: copy.loading,
    ready: copy.loading,
    verified: '',
    error: copy.spamError,
    unconfigured: copy.spamUnconfigured,
  }[turnstilePhase];
  const feedbackMessage = status.kind === 'idle' ? turnstileMessage : status.message;
  const feedbackIsError = status.kind === 'error' || (status.kind === 'idle' && turnstilePhase === 'error');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const reachability = String(data.get('reachability') ?? '').trim();
    const message = String(data.get('message') ?? '').trim();
    if (!reachability || reachability.length > 200) {
      setStatus({ kind: 'error', message: copy.invalidReachability });
      return;
    }
    if (!token) {
      setStatus({ kind: 'error', message: siteKey ? copy.completeSpam : copy.spamUnconfigured });
      return;
    }
    setStatus({ kind: 'sending', message: copy.sending });
    try {
      const response = await fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reachability, message, turnstileToken: token }),
      });
      if (response.status === 429) {
        setStatus({ kind: 'error', message: copy.rateLimited });
        return;
      }
      if (!response.ok) throw new Error('Contact request failed');
      setStatus({ kind: 'sent', message: copy.sent });
      form.reset();
    } catch {
      setStatus({ kind: 'error', message: copy.error });
    } finally {
      resetTurnstile();
    }
  };

  return (
    <section id="contact" aria-labelledby="contact-title" className="portfolio-section flex min-h-[calc(100svh-var(--header-height))] snap-start items-center scroll-mt-0 py-6 max-mobile:min-h-svh max-mobile:items-start max-mobile:pt-[calc(var(--header-height)_+_24px)] desktop:min-h-svh desktop:pb-6 desktop:pt-[96px]"><div className="section-inner mx-auto flex min-h-[calc(100svh-var(--header-height)-48px)] w-full flex-col justify-between px-4 min-[48rem]:max-w-[1200px] min-[48rem]:px-16 max-mobile:min-h-0 desktop:relative desktop:min-h-0 desktop:gap-y-12">
      <div className="grid grid-cols-1 grid-rows-none items-stretch gap-6 min-[48rem]:grid-cols-2 min-[48rem]:items-start min-[48rem]:gap-x-12">
        <div className="contents desktop:absolute desktop:left-16 desktop:right-[calc(50%+24px)] desktop:top-[calc(50svh-96px)] desktop:-translate-y-1/2 desktop:flex desktop:flex-col desktop:justify-center desktop:gap-6">
        <h2 id="contact-title" className="m-0 self-start font-mono text-[length:var(--heading-size)] font-semibold leading-[1.08] tracking-[-0.055em] desktop:text-[44px]"><ContactLabel phoneLabel={contact.title} /></h2>
        <aside className="row-start-3 flex flex-wrap justify-center gap-3 min-[48rem]:row-start-2 min-[48rem]:grid min-[48rem]:grid-cols-5 min-[48rem]:justify-start min-[48rem]:gap-3 desktop:gap-4">
          {contact.methods.map((method) => <Button styleMode="tailwind" key={method.name} href={method.href} aria-label={method.name} title={method.name} target={method.external ? '_blank' : undefined} rel={method.external ? 'noreferrer' : undefined} className="aspect-square h-12 w-12 flex-none flex-col items-center justify-center gap-1.5 rounded-xl border border-chip bg-surface p-0 text-[0px] hover:translate-y-0 hover:border-chip min-[48rem]:h-auto min-[48rem]:w-full min-[48rem]:flex min-[48rem]:gap-1.5 min-[48rem]:rounded-[18px] min-[48rem]:border-transparent min-[48rem]:px-4 desktop:px-6 min-[48rem]:text-[clamp(10px,1.15vw,16px)] desktop:hover:-translate-y-[3px] min-[48rem]:hover:border-accent desktop:focus-visible:-translate-y-[3px] desktop:focus-visible:border-accent">
            {method.icon && <span aria-hidden="true" className="h-5 w-5 flex-none min-[48rem]:h-6 min-[48rem]:w-6" style={{ backgroundColor: method.color, mask: 'url("' + logoPath(method.icon) + '") center / contain no-repeat', WebkitMask: 'url("' + logoPath(method.icon) + '") center / contain no-repeat' }} />}
            <span>{method.name}</span>
          </Button>)}
        </aside>
        </div>
        <form onSubmit={submit} className="row-start-2 flex min-w-0 flex-col gap-3 rounded-[var(--radius)] bg-surface p-3 max-mobile:w-full min-[48rem]:col-start-2 min-[48rem]:p-6 [&>p]:m-0">
          <label htmlFor="contact-reachability">{copy.reachabilityLabel}</label>
          <input className="min-h-12 w-full min-w-0 rounded-2xl border border-chip bg-background px-4 py-3 text-copy placeholder:text-muted" id="contact-reachability" name="reachability" placeholder={copy.reachabilityPlaceholder} required maxLength={200} />
          <label htmlFor="contact-message">{copy.messageLabel}</label>
          <textarea className="min-h-[120px] w-full min-w-0 resize-none rounded-2xl border border-chip bg-background px-4 py-3 text-copy" id="contact-message" name="message" required rows={4} maxLength={2000} />
          {siteKey && <div className="flex w-full min-w-0 justify-center overflow-visible" role="group" aria-label={copy.spamLabel}>
            <div ref={widgetRef} className="turnstile-widget max-mobile:w-full max-mobile:min-w-0" />
          </div>}
          <Button styleMode="tailwind" variant="filled" className="mt-2" type="submit" disabled={status.kind === 'sending' || !token}>
            {status.kind === 'sending' ? copy.sendingButton : copy.send}
          </Button>
          {feedbackMessage && <p className={`text-center text-sm leading-5 ${feedbackIsError ? 'text-[#f0a8a8]' : 'text-muted'}`} role={feedbackIsError ? 'alert' : 'status'}>{feedbackMessage}</p>}
        </form>
      </div>
      <SiteFooter />
    </div></section>
  );
}
