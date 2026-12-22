'use client';

import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import { identity, site } from '@/config/site';
import { getDictionary } from '@/i18n/dictionary';
import { screenPath, type Lang } from '@/i18n/routes';
import { LIMITS, validateContact, type ContactField } from '@/lib/contact';
import { playSound } from '@/lib/sound';
import { EnvelopeIcon } from './Icons';

type State =
  { kind: 'idle' | 'sending' | 'sent' } | { kind: 'failed'; reason: 'rate' | 'unavailable' | 'network' };

export function Contact({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).contact;
  return (
    <div className="page contact">
      <h1 tabIndex={-1}>{t.title}</h1>
      <div className="contact-side">
        <EnvelopeIcon />
        <p className="contact-to">
          <span>{t.to}</span> <strong>{site.owner}</strong>
        </p>
        <p>{t.intro}</p>
        <dl className="contact-links">
          <div>
            <dt>{t.github}</dt>
            <dd>
              <a href={site.github} target="_blank" rel="noopener me">
                github.com/b2tn
              </a>
            </dd>
          </div>
          {/* Une ligne sans valeur dans src/config/site.ts ne s'affiche pas. */}
          {identity.email ? (
            <div>
              <dt>{t.email}</dt>
              <dd>
                <a href={`mailto:${identity.email}`}>{identity.email}</a>
              </dd>
            </div>
          ) : null}
          {identity.instagram ? (
            <div>
              <dt>{t.instagram}</dt>
              <dd>
                <a href={`https://www.instagram.com/${identity.instagram}`} target="_blank" rel="noopener me">
                  @{identity.instagram}
                </a>
              </dd>
            </div>
          ) : null}
          {identity.cv ? (
            <div>
              <dt>{t.cv}</dt>
              <dd>
                <a href={identity.cv} download>
                  {t.cvDownload}
                </a>
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
      <div className="letter">
        <ContactForm lang={lang} />
      </div>
    </div>
  );
}

function ContactForm({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).contact;
  const form = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [invalid, setInvalid] = useState<ContactField[]>([]);

  const readForm = () => {
    const data = new FormData(form.current ?? undefined);
    const text = (name: string) => String(data.get(name) ?? '');
    return {
      name: text('name'),
      email: text('email'),
      message: text('message'),
      consent: data.get('consent') === 'on',
      website: text('website'),
    };
  };

  const showErrors = (fields: ContactField[]) => {
    setInvalid(fields);
    playSound('error');
    const first = fields[0] && form.current?.elements.namedItem(fields[0]);
    if (first instanceof HTMLElement) first.focus();
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (state.kind === 'sending') return;
    const values = readForm();
    const errors = validateContact(values);
    if (errors.length > 0) {
      setState({ kind: 'idle' });
      showErrors(errors);
      return;
    }
    setInvalid([]);
    setState({ kind: 'sending' });
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, lang }),
      });
      if (response.ok) {
        playSound('sent');
        setState({ kind: 'sent' });
        return;
      }
      if (response.status === 422) {
        const body = (await response.json()) as { fields?: ContactField[] };
        setState({ kind: 'idle' });
        showErrors(body.fields ?? ['message']);
        return;
      }
      setState({ kind: 'failed', reason: response.status === 429 ? 'rate' : 'unavailable' });
    } catch {
      setState({ kind: 'failed', reason: 'network' });
    }
    playSound('error');
  }

  if (state.kind === 'sent') {
    return (
      <div className="letter-body sent">
        {/* Le bouton qui avait le focus vient de disparaître : on le reprend ici. */}
        <p role="status" tabIndex={-1} ref={(element) => element?.focus()}>
          {t.sent}
        </p>
        <button type="button" className="small-button" onClick={() => setState({ kind: 'idle' })}>
          {t.again}
        </button>
      </div>
    );
  }

  const field = (name: ContactField) => ({
    id: `contact-${name}`,
    name,
    'aria-invalid': invalid.includes(name) || undefined,
    'aria-describedby': invalid.includes(name) ? `contact-${name}-error` : undefined,
    onChange: () => {
      if (invalid.includes(name)) setInvalid(invalid.filter((other) => other !== name));
    },
  });
  const error = (name: ContactField) =>
    invalid.includes(name) ? (
      <p className="field-error" id={`contact-${name}-error`}>
        {t.errors[name]}
      </p>
    ) : null;

  return (
    <form ref={form} className="letter-body form" onSubmit={submit} noValidate>
      <div className="field half">
        <label htmlFor="contact-name">{t.name}</label>
        <input {...field('name')} type="text" autoComplete="name" required maxLength={LIMITS.name} />
        {error('name')}
      </div>
      <div className="field half">
        <label htmlFor="contact-email">{t.yourEmail}</label>
        <input
          {...field('email')}
          type="email"
          autoComplete="email"
          spellCheck={false}
          required
          maxLength={LIMITS.email}
        />
        {error('email')}
      </div>
      <div className="field">
        <label htmlFor="contact-message">{t.message}</label>
        <textarea {...field('message')} rows={3} required maxLength={LIMITS.message} />
        {error('message')}
      </div>
      <div className="trap" aria-hidden="true">
        <label htmlFor="contact-website">{t.honeypot}</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="field">
        <label className="check">
          <input {...field('consent')} type="checkbox" required />
          <span>{t.consent}</span>
        </label>
        {error('consent')}
        <p className="hint">
          {t.notice}{' '}
          <Link href={screenPath('privacy', lang)} scroll={false}>
            {t.noticeLink}
          </Link>
        </p>
      </div>
      <button type="submit" className="pill pill-start" aria-disabled={state.kind === 'sending'}>
        {state.kind === 'sending' ? t.sending : t.send}
      </button>
      <p role="alert" className="field-error form-error">
        {state.kind === 'failed' ? t.errors[state.reason] : ''}
      </p>
    </form>
  );
}
