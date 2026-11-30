import { useEffect, useState } from 'react';

export function ProfileSidebar({ profile, lang, onLanguageChange }) {
  const [activeSection, setActiveSection] = useState('works');
  const fa = lang === 'fa';
  const t = (persian, english) => fa ? persian : english;
  const navigation = [
    ['works', t('پروژه‌ها', 'Projects')],
    ['about', t('دربارهٔ من', 'About')],
    ['contact', t('تماس', 'Contact')],
  ];

  useEffect(() => {
    const sections = navigation.map(([id]) => document.getElementById(id));
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActiveSection(entry.target.id);
      }
    }, { rootMargin: '-8% 0px -55% 0px' });
    sections.forEach(section => section && observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return <aside className="profile-sidebar" aria-label={t('معرفی و راه‌های ارتباط', 'Introduction and contact')}>
    <div className="profile-panel">
      <div className="profile-toolbar">
        <nav aria-label={t('ناوبری اصلی', 'Main navigation')}>
          {navigation.map(([id, label]) => <a
            key={id}
            href={`#${id}`}
            aria-current={activeSection === id ? 'location' : undefined}
            onClick={() => setActiveSection(id)}
          >{label}</a>)}
        </nav>
        <button className="profile-language" onClick={onLanguageChange}
          aria-label={t('Switch to English', 'تغییر زبان به فارسی')}
          lang={fa ? 'en' : 'fa'}>{t('EN', 'فا')}</button>
      </div>

      <div className="profile-intro">
        <p className="profile-name">{profile.name[lang]}<span>{t('طراح محصول', 'Product designer')}</span></p>
        <h1 id="intro-title">{profile.headline[lang]}</h1>
        <p className="profile-description">{profile.intro[lang]}</p>
        <div className="profile-actions">
          <a className="profile-primary" href="#contact">
            {t('گفت‌وگوی همکاری', 'Discuss collaboration')}
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
          <a className="profile-resume" href={profile.resume} target="_blank" rel="noopener">
            {t('مشاهدهٔ رزومه', 'View résumé')}<span>PDF</span>
          </a>
        </div>
      </div>

      <div className="profile-details">
        <div className="profile-detail">
          <span>{t('ایمیل', 'Email')}</span>
          <a href={`mailto:${profile.email}`} dir="ltr">{profile.email}</a>
        </div>
        <div className="profile-detail">
          <span>{t('حضور حرفه‌ای', 'Professional profiles')}</span>
          <div className="profile-socials">
            <a href={profile.linkedin} target="_blank" rel="noopener" lang="en">LinkedIn <span aria-hidden="true">↗</span></a>
            <a href={profile.dribbble} target="_blank" rel="noopener" lang="en">Dribbble <span aria-hidden="true">↗</span></a>
          </div>
        </div>
        <p className="profile-focus">{profile.focus[lang]}</p>
      </div>
      <a className="profile-bottom-link" href="#what-i-do">{t('حوزه‌های طراحی', 'Design disciplines')}<span aria-hidden="true">↓</span></a>
    </div>
  </aside>;
}
