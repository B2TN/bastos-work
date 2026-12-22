'use client';

import Link from 'next/link';
import { getDictionary } from '@/i18n/dictionary';
import { screenPath, type Lang } from '@/i18n/routes';
import { leaveMenu } from '@/lib/navigation';
import { usePrefs } from '@/lib/prefs';
import { playSound } from '@/lib/sound';
import { Clock } from './Clock';
import { EnvelopeIcon } from './Icons';
import { MusicSign } from './MusicSign';
import { Wave } from './Wave';

const hover = () => playSound('hover');

export function BottomBar({ lang }: { lang: Lang }) {
  const t = getDictionary(lang);
  const { mailSeen } = usePrefs();

  return (
    <nav className="bar" aria-label="bastos.work">
      <Wave />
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
        <span aria-hidden="true">
          bastos
          <br />
          .work
        </span>
      </Link>
      <Clock lang={lang} inline />
      <MusicSign lang={lang} />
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
