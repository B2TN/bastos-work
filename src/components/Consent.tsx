'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { trackers } from '@/data/trackers';
import { getDictionary } from '@/i18n/dictionary';
import type { Lang } from '@/i18n/routes';
import { CONSENT_KEY, createRecord, needsChoice, parseRecord } from '@/lib/consent';
import { resetPrefs } from '@/lib/prefs';
import { playSound } from '@/lib/sound';

const ids = trackers.map((tracker) => tracker.id);
const listeners = new Set<() => void>();
const loaded = new Set<string>();

function readRaw(): string | null {
  try {
    return localStorage.getItem(CONSENT_KEY);
  } catch {
    return null;
  }
}

function store(granted: string[] | null) {
  try {
    if (granted === null) localStorage.removeItem(CONSENT_KEY);
    else
      localStorage.setItem(
        CONSENT_KEY,
        JSON.stringify(createRecord(ids, granted, new Date(), crypto.randomUUID())),
      );
  } catch {
    // Sans stockage, aucun traceur n'est chargé et la question sera reposée.
  }
  // Un script déjà chargé ne peut pas être retiré à chaud : on recharge la page sans lui.
  if ([...loaded].some((id) => !granted?.includes(id))) {
    location.reload();
    return;
  }
  listeners.forEach((listener) => listener());
}

function useConsent() {
  const raw = useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    readRaw,
    () => null,
  );
  return parseRecord(raw);
}

const useHydrated = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

/** N'affiche rien tant que `trackers` est vide. */
export function ConsentBanner({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).consent;
  const record = useConsent();
  const hydrated = useHydrated();
  const granted = record && !needsChoice(record, ids, new Date()) ? record.granted.join() : '';

  useEffect(() => {
    for (const tracker of trackers) {
      if (!granted.split(',').includes(tracker.id) || loaded.has(tracker.id)) continue;
      loaded.add(tracker.id);
      tracker.load();
    }
  }, [granted]);

  if (!hydrated || !needsChoice(record, ids, new Date())) return null;
  return (
    <section className="consent-banner" aria-labelledby="consent-title">
      <h2 id="consent-title">{t.bannerTitle}</h2>
      <p>{t.bannerText}</p>
      <TrackerChoices key={record?.id ?? 'new'} lang={lang} granted={[]} />
    </section>
  );
}

function TrackerChoices({ lang, granted }: { lang: Lang; granted: string[] }) {
  const t = getDictionary(lang).consent;
  const [choice, setChoice] = useState(granted);
  return (
    <>
      <ul className="consent-list">
        {trackers.map((tracker) => (
          <li key={tracker.id}>
            <label className="check">
              <input
                type="checkbox"
                checked={choice.includes(tracker.id)}
                onChange={(event) =>
                  setChoice(
                    event.target.checked ? [...choice, tracker.id] : choice.filter((id) => id !== tracker.id),
                  )
                }
              />
              <span>
                <strong>{tracker.name}</strong> {tracker.purpose[lang]}
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="consent-actions">
        <button type="button" className="small-button" onClick={() => store([])}>
          {t.refuse}
        </button>
        <button type="button" className="small-button" onClick={() => store(ids)}>
          {t.accept}
        </button>
        <button type="button" className="small-button" onClick={() => store(choice)}>
          {t.save}
        </button>
      </div>
    </>
  );
}

export function ConsentManager({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).consent;
  const record = useConsent();
  const [cleared, setCleared] = useState(false);
  return (
    <section className="panel" id="cookies" aria-labelledby="cookies-title">
      <h2 id="cookies-title">{t.title}</h2>
      <p>{t.intro}</p>
      <p>
        <strong>{t.necessary}.</strong> {t.necessaryText}
      </p>
      {trackers.length === 0 ? (
        <p>{t.none}</p>
      ) : (
        <TrackerChoices key={record?.id ?? 'new'} lang={lang} granted={record?.granted ?? []} />
      )}
      {record ? (
        <p>
          {t.recorded} {new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(record.date))}.{' '}
          <button type="button" className="link" onClick={() => store(null)}>
            {t.withdraw}
          </button>
        </p>
      ) : null}
      <button
        type="button"
        className="small-button"
        onClick={() => {
          playSound('click');
          resetPrefs();
          setCleared(true);
        }}
      >
        {t.reset}
      </button>
      <p role="status" className="status">
        {cleared ? t.resetDone : ''}
      </p>
    </section>
  );
}
