import { useEffect, useId, useState } from 'react';

export function SiteHeader({ profile, lang, onLanguageChange }) {
  const [activeSection, setActiveSection] = useState('works');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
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

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 680) setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  return (
    <header className="swiss-header">
      <div className="swiss-shell swiss-header-inner">
        <a className="swiss-brand" href="#top" onClick={() => setMenuOpen(false)}>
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

          <button
            type="button"
            className="swiss-menu-btn"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? t('بستن فهرست', 'Close menu') : t('باز کردن فهرست', 'Open menu')}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              {menuOpen ? (
                <path
                  d="M4.5 4.5L13.5 13.5M13.5 4.5L4.5 13.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M2.5 6H15.5M2.5 12H15.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id={menuId}
          className="swiss-mobile-nav"
          aria-label={t('ناوبری موبایل', 'Mobile navigation')}
        >
          <div className="swiss-shell swiss-mobile-nav-inner">
            {navigation.map(([id, label], idx) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={activeSection === id ? 'location' : undefined}
                onClick={() => {
                  setActiveSection(id);
                  setMenuOpen(false);
                }}
              >
                <span className="mobile-nav-num" aria-hidden="true">
                  {new Intl.NumberFormat(fa ? 'fa-IR' : 'en-US', {
                    minimumIntegerDigits: 2,
                  }).format(idx + 1)}
                </span>
                <span>{label}</span>
              </a>
            ))}
          </div>
        </nav>
      )}
      <div className="header-progress" aria-hidden="true" />
    </header>
  );
}
