'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useId, type ReactNode } from 'react';
import { getDictionary } from '@/i18n/dictionary';
import { screenPath, translatePath, type Lang } from '@/i18n/routes';
import { CRT_LEVELS, setPrefs, useFinePointer, usePrefs, useReduced, type Prefs } from '@/lib/prefs';
import { playSound } from '@/lib/sound';
import { ConsentManager } from './Consent';

export function Settings({ lang }: { lang: Lang }) {
  const dictionary = getDictionary(lang);
  const t = dictionary.settings;
  const prefs = usePrefs();
  const reduced = useReduced();
  const finePointer = useFinePointer();
  const pathname = usePathname();
  const update = (patch: Partial<Prefs>) => {
    setPrefs(patch);
    playSound('click');
  };

  return (
    <div className="page page-list">
      <h1 tabIndex={-1}>{t.title}</h1>
      <div className="settings">
        <section className="panel" aria-labelledby="display-title">
          <h2 id="display-title">{t.display}</h2>
          <Row label={t.language} as="nav">
            <div className="segments">
              {/* Lien classique : chaque langue a sa propre page complète. */}
              {(['fr', 'en'] as const).map((code) => (
                <a
                  key={code}
                  href={translatePath(pathname, lang, code)}
                  hrefLang={code}
                  lang={code}
                  aria-current={code === lang ? 'true' : undefined}
                >
                  {code === 'fr' ? 'Français' : 'English'}
                </a>
              ))}
            </div>
          </Row>
          <fieldset className="row">
            <legend>{t.theme}</legend>
            <div className="segments">
              {(['light', 'dark', 'auto'] as const).map((theme) => (
                <label key={theme}>
                  <input
                    type="radio"
                    name="theme"
                    value={theme}
                    checked={prefs.theme === theme}
                    onChange={() => update({ theme })}
                  />
                  <span>{t[theme]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="row">
            <legend>{t.crt}</legend>
            <div className="segments">
              {CRT_LEVELS.map((crt) => (
                <label key={crt}>
                  <input
                    type="radio"
                    name="crt"
                    value={crt}
                    checked={prefs.crt === crt}
                    onChange={() => update({ crt })}
                  />
                  <span>{t.crtLevels[crt]}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <Switch
            label={t.cursor}
            checked={prefs.cursor}
            onChange={(cursor) => update({ cursor })}
            hint={finePointer ? undefined : t.cursorTouch}
          />
          <Switch
            label={t.power}
            checked={prefs.power}
            onChange={(power) => update({ power })}
            hint={t.powerHint}
          />
          <Switch label={t.reduced} checked={reduced} onChange={(value) => update({ reduced: value })} />
        </section>

        <section className="panel" aria-labelledby="audio-title">
          <h2 id="audio-title">{t.audio}</h2>
          <Switch label={t.sound} checked={prefs.sound} onChange={(sound) => update({ sound })} />
          <Switch label={t.music} checked={prefs.music} onChange={(music) => update({ music })} />
          <label className="row">
            <span>{t.volume}</span>
            <span className="range">
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={prefs.volume}
                onChange={(event) => setPrefs({ volume: Number(event.target.value) })}
                onPointerUp={() => playSound('click')}
              />
              <output>{prefs.volume}</output>
            </span>
          </label>
        </section>

        <ConsentManager lang={lang} />

        <nav className="panel" aria-labelledby="info-title">
          <h2 id="info-title">{t.info}</h2>
          <ul className="info-links">
            {(['legal', 'privacy', 'terms', 'accessibility'] as const).map((id) => (
              <li key={id}>
                <Link href={screenPath(id, lang)} scroll={false} onClick={() => playSound('click')}>
                  {dictionary.legalNav[id]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}

function Row({
  label,
  as: Tag = 'div',
  children,
}: {
  label: string;
  as?: 'div' | 'nav';
  children: ReactNode;
}) {
  const id = useId();
  return (
    <Tag className="row" aria-labelledby={id}>
      <span id={id}>{label}</span>
      {children}
    </Tag>
  );
}

interface SwitchProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
}

function Switch({ label, checked, onChange, hint }: SwitchProps) {
  const id = useId();
  return (
    <div className="row row-switch">
      <span>
        <span id={id}>{label}</span>
        {hint ? (
          <small id={`${id}-hint`} className="hint">
            {hint}
          </small>
        ) : null}
      </span>
      <button
        type="button"
        role="switch"
        className="switch"
        aria-checked={checked}
        aria-labelledby={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onClick={() => onChange(!checked)}
      >
        <span className="knob" />
      </button>
    </div>
  );
}
