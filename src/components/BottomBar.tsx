'use client';

import Link from 'next/link';
import { getDictionary } from '@/i18n/dictionary';
import { screenPath, type Lang } from '@/i18n/routes';
import { leaveMenu } from '@/lib/navigation';
import { usePrefs } from '@/lib/prefs';
import { playSound } from '@/lib/sound';
import { Clock } from './Clock';
import { EnvelopeIcon } from './Icons';

const hover = () => playSound('hover');

export function BottomBar({ lang }: { lang: Lang }) {
  const t = getDictionary(lang);
  const { mailSeen } = usePrefs();

  return (
    <nav className="bar" aria-label="Bastos">
      <BarShape />
      <Link
        href={screenPath('settings', lang)}
        scroll={false}
        className="round round-brand"
        data-nav
        data-origin="settings"
        aria-label={t.openSettings}
        onPointerEnter={hover}
        onClick={(event) => {
          leaveMenu('settings', event.currentTarget);
          playSound('open');
        }}
      >
        <span aria-hidden="true">Bastos</span>
      </Link>
      <Clock lang={lang} />
      <Link
        href={screenPath('contact', lang)}
        scroll={false}
        className="round round-mail"
        data-nav
        data-origin="contact"
        aria-label={mailSeen ? t.openContact : `${t.openContact}, ${t.newMail}`}
        onPointerEnter={hover}
        onClick={(event) => {
          leaveMenu('contact', event.currentTarget);
          playSound('open');
        }}
      >
        <EnvelopeIcon />
        {mailSeen ? null : (
          <span className="badge" aria-hidden="true">
            1
          </span>
        )}
      </Link>
    </nav>
  );
}

/** Barre argentée : haute sur les côtés, creusée au centre. L'horloge tient entièrement sous le trait. */
function BarShape() {
  const curve = 'M0 8H150C235 8 235 34 330 34H670C765 34 765 8 850 8H1000';
  return (
    <svg
      className="bar-shape"
      viewBox="0 0 1000 150"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="bar-metal" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="var(--bar-top)" />
          <stop offset="0.5" stopColor="var(--bar-mid)" />
          <stop offset="1" stopColor="var(--bar-low)" />
        </linearGradient>
      </defs>
      <path d={`${curve}V150H0Z`} fill="url(#bar-metal)" />
      <path d={curve} className="bar-glow" transform="translate(0 4)" />
      <path d={curve} className="bar-line" />
    </svg>
  );
}
