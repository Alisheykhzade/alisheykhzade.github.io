import { useEffect, useState } from 'react';

export function SiteHeader({ profile, lang, onLanguageChange }) {
  const [activeSection, setActiveSection] = useState('works');
  const fa = lang === 'fa';
  const t = (persian, english) => (fa ? persian : english);

  const navigation = [
    ['works', t('پروژه‌ها', 'Work')],
    ['what-i-do', t('حوزه‌های طراحی', 'Disciplines')],
    ['about', t('دربارهٔ من', 'About')],
    ['contact', t('تماس', 'Contact')],
  ];

  useEffect(() => {
    const sections = navigation.map(([id]) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: '-18% 0px -60% 0px' },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="swiss-header">
      <div className="swiss-shell swiss-header-inner">
        <a className="swiss-brand" href="#top">
          <span>{profile.name[lang]}</span>
          <small>{t('طراح محصول', 'Product Designer')}</small>
        </a>

        <div className="swiss-header-end">
          <nav className="swiss-nav" aria-label={t('ناوبری اصلی', 'Main navigation')}>
            {navigation.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={activeSection === id ? 'location' : undefined}
                onClick={() => setActiveSection(id)}
              >
                {label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            className="swiss-lang"
            onClick={(event) => onLanguageChange(event.currentTarget)}
            aria-label={t('Switch to English', 'تغییر زبان به فارسی')}
            lang={fa ? 'en' : 'fa'}
          >
            <span className={fa ? 'is-active' : undefined}>FA</span>
            <span className="lang-slash" aria-hidden="true">/</span>
            <span className={!fa ? 'is-active' : undefined}>EN</span>
          </button>
        </div>
      </div>
      <div className="header-progress" aria-hidden="true" />
    </header>
  );
}
