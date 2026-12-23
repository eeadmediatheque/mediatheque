'use client';
import Link from 'next/link';
import { useI18n } from '../lib/i18n';

export default function Header() {
  const { lang, setLang, t } = useI18n();
  return (
    <header className="header">
      <Link href="/" className="brand">{t('site')}</Link>
      <nav>
        <Link href="/admin/">{t('admin')}</Link>
        <button className={lang === 'fr' ? 'on' : ''} onClick={() => setLang('fr')}>FR</button>
        <button className={lang === 'en' ? 'on' : ''} onClick={() => setLang('en')}>EN</button>
      </nav>
    </header>
  );
}
