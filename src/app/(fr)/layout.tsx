import type { ReactNode } from 'react';
import { RootDocument } from '../render';
import '../globals.css';

export { viewport } from '../render';

export default function Layout({ children }: { children: ReactNode }) {
  return <RootDocument lang="fr">{children}</RootDocument>;
}
