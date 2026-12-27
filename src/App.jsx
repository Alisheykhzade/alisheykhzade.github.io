import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import portfolio from './portfolio.json';
import { Services } from './Services';
import { ProjectCover } from './ProjectCover';
import { SiteHeader } from './SiteHeader';
import { ProjectDialog } from './ProjectDialog';
import { useGalleryMotion } from './useGalleryMotion';
import { ArrowDiagonal, ArrowDown, ArrowForward, CheckIcon } from './Icons';

const byId = new Map(portfolio.projects.map((p) => [p.id, p]));
const categories = portfolio.categories.map((category) => ({
  ...category,
  items: category.projects.map((id) => byId.get(id)),
}));
const categoryByProject = new Map(
  categories.flatMap((category) => category.projects.map((id) => [id, category])),
);

const profile = portfolio.profile;

const hashProject = () => {
  const id = location.hash.startsWith('#project-') ? location.hash.slice(9) : null;
  return categoryByProject.has(id) ? id : null;
};

const hashCategory = () =>
  categories.find((category) => location.hash === `#category-${category.id}`)?.id;

function galleryCategory(projectId, fallback = categories[0].id) {
  return (
    categoryByProject.get(projectId)?.id ??
    hashCategory() ??
    history.state?.galleryCategory ??
    fallback
  );
}

function resolveGalleryHash() {
  if (location.hash === '#archive') history.replaceState(history.state, '', '#works');
  return document.getElementById(hashCategory() ? 'works' : location.hash.slice(1));
}

function formatNumber(num, fa, minDigits = 1) {
  return new Intl.NumberFormat(fa ? 'fa-IR' : 'en-US', {
    useGrouping: false,
    minimumIntegerDigits: minDigits,
  }).format(num);
}

function formatPhone(raw, fa) {
  if (fa) {
    const local = raw.replace(/^\+98/, '0');
    const grouped = local.replace(/^(\d{4})(\d{3})(\d{4})$/, '$1 $2 $3');
    return grouped.replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
  }
  return raw.replace(/^(\+98)(\d{3})(\d{3})(\d{4})$/, '$1 $2 $3 $4');
}

// Balanced 12-column Swiss editorial rows with zero orphan gaps and zero awkward offsets.
// Row 1 showcases 2 lead works (6+6) for enterprise & websites, followed by crisp 3-up / 2-up cadence.
function getSwissCellLayout(index, total) {
  if (total === 3) {
    return 'span-4';
  }
  if (total === 11) {
    // 2 (6+6) + 3 (4+4+4) + 3 (4+4+4) + 3 (4+4+4) = 11
    if (index === 0 || index === 1) return 'span-6 swiss-cell--lead';
    return 'span-4';
  }
  if (total === 15) {
    // 2 (6+6) + 3 (4+4+4) + 2 (6+6) + 3 (4+4+4) + 2 (6+6) + 3 (4+4+4) = 15
    if (index === 0 || index === 1) return 'span-6 swiss-cell--lead';
    if (index === 5 || index === 6 || index === 10 || index === 11) return 'span-6';
    return 'span-4';
  }
  return 'span-4';
}

function ProjectCell({ project, index, total, lang, openProject }) {
  const fa = lang === 'fa';
  const title = project[fa ? 'nameFa' : 'nameEn'];
  const type = project[fa ? 'typeFa' : 'typeEn'];
  const desc = project[fa ? 'descriptionFa' : 'descriptionEn'];
  const badge = project.badge?.[lang];
  const roleShort = project.role?.[lang];
  const titleId = `card-title-${project.id}`;
  const typeId = `card-type-${project.id}`;
  const layoutClass = getSwissCellLayout(index, total);
  const numLabel = formatNumber(index + 1, fa, 2);

  return (
    <article className={`swiss-cell ${layoutClass}`}>
      <div className="swiss-cell-inner">
        <a
          className="swiss-cell-link"
          href={`#project-${project.id}`}
          aria-haspopup="dialog"
          aria-labelledby={titleId}
          aria-describedby={badge ? `${typeId} card-badge-${project.id}` : typeId}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            openProject(project.id, event.currentTarget);
          }}
        >
          <div className="swiss-media-frame">
            <ProjectCover
              project={project}
              title={fa ? `نمای طراحی ${title}` : `${title} design preview`}
              eager={index < 2}
              priority={index === 0}
            />
          </div>

          <div className="swiss-caption">
            <div className="swiss-caption-top">
              <h3 id={titleId}>
                <span className="swiss-num">{numLabel}</span>
                <span className="swiss-dash" aria-hidden="true">—</span>
                <bdi>{title}</bdi>
              </h3>
              <span className="swiss-arrow" aria-hidden="true">
                <ArrowDiagonal size={16} />
              </span>
            </div>

            <div className="swiss-caption-sub">
              <p id={typeId} className="swiss-type">
                {type}
              </p>
              {badge && (
                <span className="swiss-badge" id={`card-badge-${project.id}`}>
                  {badge}
                </span>
              )}
            </div>

            {(roleShort || desc) && (
              <p className="swiss-desc">{roleShort || desc}</p>
            )}
          </div>
        </a>
      </div>
    </article>
  );
}

function ProjectGallery({ categoryId, lang, onCategoryChange, openProject }) {
  const fa = lang === 'fa';

  const onTabKeyDown = (event) => {
    const current = categories.findIndex((category) => category.id === categoryId);
    let next;
    switch (event.key) {
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = categories.length - 1;
        break;
      case 'ArrowLeft':
        next = current + (fa ? 1 : -1);
        break;
      case 'ArrowRight':
        next = current + (fa ? -1 : 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    const category = categories[(next + categories.length) % categories.length];
    onCategoryChange(category.id);
    document.getElementById(`tab-${category.id}`)?.focus({ preventScroll: true });
  };

  const activeCategory = categories.find((c) => c.id === categoryId) || categories[0];

  return (
    <section
      className="swiss-gallery"
      id="works"
      tabIndex={-1}
      aria-label={fa ? 'نمونه‌کارها' : 'Projects'}
    >
      <div className="swiss-index-bar">
        <div className="swiss-shell swiss-index-bar-inner">
          <div
            className="swiss-tablist"
            role="tablist"
            aria-label={fa ? 'دسته‌بندی نمونه‌کارها' : 'Project categories'}
            onKeyDown={onTabKeyDown}
          >
            {categories.map((category, idx) => (
              <button
                key={category.id}
                type="button"
                role="tab"
                id={`tab-${category.id}`}
                aria-controls={`category-${category.id}`}
                aria-selected={category.id === categoryId}
                tabIndex={category.id === categoryId ? 0 : -1}
                onClick={() => onCategoryChange(category.id)}
              >
                <span className="tab-num">{formatNumber(idx + 1, fa, 2)}</span>
                <span>{category.title[lang]}</span>
                <span className="tab-count">{formatNumber(category.items.length, fa)}</span>
              </button>
            ))}
          </div>

          {activeCategory.description?.[lang] && (
            <p className="swiss-category-summary">
              {activeCategory.description[lang]}
            </p>
          )}
        </div>
      </div>

      <div className="swiss-shell">
        {categories.map((category) => {
          const selected = category.id === categoryId;
          return (
            <section
              key={category.id}
              id={`category-${category.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${category.id}`}
              hidden={!selected}
            >
              {selected && (
                <>
                  <h2 className="sr-only">{category.title[lang]}</h2>
                  <div className="swiss-grid">
                    {category.items.map((project, index) => (
                      <ProjectCell
                        key={project.id}
                        project={project}
                        index={index}
                        total={category.items.length}
                        lang={lang}
                        openProject={openProject}
                      />
                    ))}
                  </div>
                </>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}

export function App() {
  const layoutRef = useRef(null);
  const [lang, setLang] = useState(() =>
    new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'fa',
  );
  const [activeId, setActiveId] = useState(hashProject);
  const [categoryId, setCategoryId] = useState(() => galleryCategory(activeId));
  const [emailStatus, setEmailStatus] = useState('');
  const [emailCopied, setEmailCopied] = useState(false);
  const previousFocus = useRef(null);
  const savedScrollY = useRef(null);
  const activeProject = useRef(activeId);
  const contactAnchorPending = useRef(false);

  useGalleryMotion(layoutRef, lang, categoryId);

  const fa = lang === 'fa';
  const t = (f, e) => (fa ? f : e);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = fa ? 'rtl' : 'ltr';
    document.title = fa ? 'علی شیخ‌زاده — طراح محصول' : 'Ali Sheykhzade — Product Designer';
    document.querySelector('meta[name="description"]')?.setAttribute('content', profile.intro[lang]);
  }, [lang, fa]);

  useEffect(() => {
    if (!emailCopied) return;
    const timer = setTimeout(() => {
      setEmailCopied(false);
      setEmailStatus('');
    }, 3200);
    return () => clearTimeout(timer);
  }, [emailCopied]);

  useLayoutEffect(() => {
    if (!contactAnchorPending.current) return;
    contactAnchorPending.current = false;
    const contactEl = document.getElementById('contact');
    if (!contactEl) return;
    contactEl.scrollIntoView({ behavior: 'instant', block: 'start' });

    let cancelled = false;
    const cancelOnUserScroll = () => {
      cancelled = true;
    };
    addEventListener('wheel', cancelOnUserScroll, { once: true, passive: true });
    addEventListener('touchstart', cancelOnUserScroll, { once: true, passive: true });
    document.fonts.ready.then(() => {
      if (!cancelled) {
        document.getElementById('contact')?.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
      removeEventListener('wheel', cancelOnUserScroll);
      removeEventListener('touchstart', cancelOnUserScroll);
    });
  }, [lang]);

  useEffect(() => {
    const sync = () => {
      const nextLang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'fa';
      setLang(nextLang);
      setEmailStatus('');
      setEmailCopied(false);
      const next = hashProject();
      const opener = previousFocus.current;
      const prevScroll = savedScrollY.current;
      const wasOpen = Boolean(activeProject.current);
      const archive = location.hash === '#archive';
      const category = galleryCategory(next, null);
      activeProject.current = next;
      setActiveId(next);
      if (category) setCategoryId(category);
      if (archive) resolveGalleryHash()?.scrollIntoView();
      if (!next && wasOpen) {
        requestAnimationFrame(() => {
          if (typeof prevScroll === 'number') {
            window.scrollTo({ top: prevScroll, behavior: 'instant' });
          }
          if (opener && opener.isConnected) {
            opener.focus({ preventScroll: true });
          }
        });
      }
    };

    const target = resolveGalleryHash();
    const hash = location.hash;
    if (target) {
      document.fonts.ready.then(() => {
        if (location.hash === hash) target.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
    }
    addEventListener('hashchange', sync);
    addEventListener('popstate', sync);
    return () => {
      removeEventListener('hashchange', sync);
      removeEventListener('popstate', sync);
    };
  }, []);

  const selectCategory = (id) => {
    if (id === categoryId) return;
    history.replaceState({ ...history.state, galleryCategory: categoryId }, '');
    history.pushState({ galleryCategory: id }, '', `#category-${id}`);
    setCategoryId(id);
  };

  const openProject = (id, opener) => {
    previousFocus.current = opener;
    savedScrollY.current = window.scrollY;
    activeProject.current = id;
    history.pushState(
      { portfolioProject: id, galleryCategory: categoryId },
      '',
      `#project-${id}`,
    );
    setActiveId(id);
  };

  const closeProject = () => {
    if (history.state?.portfolioProject) {
      history.back();
      return;
    }
    history.replaceState({ galleryCategory: categoryId }, '', `#category-${categoryId}`);
    activeProject.current = null;
    setActiveId(null);
    requestAnimationFrame(() => {
      if (previousFocus.current && previousFocus.current.isConnected) {
        if (typeof savedScrollY.current === 'number') {
          window.scrollTo({ top: savedScrollY.current, behavior: 'instant' });
        }
        previousFocus.current.focus({ preventScroll: true });
        return;
      }
      const gallery = document.getElementById('works');
      gallery?.focus({ preventScroll: true });
      gallery?.scrollIntoView({ behavior: 'instant' });
    });
  };

  const navigateProject = (id) => {
    activeProject.current = id;
    history.replaceState(
      {
        ...history.state,
        portfolioProject: history.state?.portfolioProject ? id : undefined,
      },
      '',
      `#project-${id}`,
    );
    setActiveId(id);
  };

  const toggleLanguage = (triggerEl) => {
    const contactEl = document.getElementById('contact');
    const inContactControl = Boolean(triggerEl?.closest('#contact'));
    const contactVisible =
      contactEl &&
      (() => {
        const rect = contactEl.getBoundingClientRect();
        return rect.top < window.innerHeight * 0.65 && rect.bottom > 80;
      })();

    if (inContactControl || contactVisible) {
      contactAnchorPending.current = true;
    }

    const next = fa ? 'en' : 'fa';
    const url = new URL(location.href);
    if (next === 'en') url.searchParams.set('lang', 'en');
    else url.searchParams.delete('lang');
    history.replaceState(history.state, '', url);
    setEmailStatus('');
    setEmailCopied(false);
    setLang(next);
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setEmailCopied(true);
      setEmailStatus(t('نشانی ایمیل کپی شد.', 'Email copied.'));
    } catch {
      setEmailCopied(false);
      setEmailStatus(
        t('نشانی ایمیل را از متن انتخاب و کپی کنید.', 'Select and copy the email address above.'),
      );
    }
  };

  const pillars = fa
    ? [
        {
          num: '۰۱',
          title: 'ساختار اطلاعات و مسیرها',
          body: profile.about.fa[0],
        },
        {
          num: '۰۲',
          title: 'تجربهٔ عملیاتی در ابزارهای واقعی',
          body: profile.about.fa[1],
        },
        {
          num: '۰۳',
          title: 'همکاری محصول تا پیاده‌سازی',
          body: `${profile.about.fa[2]} ${profile.about.fa[3]}`,
        },
      ]
    : [
        {
          num: '01',
          title: 'Information structure & task flows',
          body: profile.about.en[0],
        },
        {
          num: '02',
          title: 'Operational depth across real tools',
          body: profile.about.en[1],
        },
        {
          num: '03',
          title: 'From product constraints to delivery',
          body: `${profile.about.en[2]} ${profile.about.en[3]}`,
        },
      ];

  return (
    <div className="swiss-page" ref={layoutRef} id="top">
      <a className="skip-link" href="#works">
        {t('رفتن به نمونه‌کارها', 'Skip to projects')}
      </a>

      <SiteHeader profile={profile} lang={lang} onLanguageChange={toggleLanguage} />

      <main className="swiss-main">
        <section className="swiss-hero" aria-labelledby="intro-title">
          <div className="swiss-shell swiss-hero-grid">
            <div className="hero-headline-col hero-reveal">
              <h1 id="intro-title">{profile.headline[lang]}</h1>
              <div className="hero-meta-strip">
                <span>{profile.focus[lang]}</span>
                <span className="meta-dot" aria-hidden="true">·</span>
                <span className="meta-count">
                  {fa
                    ? `${formatNumber(portfolio.projects.length, true)} اثر مستند`
                    : `${portfolio.projects.length} documented works`}
                </span>
              </div>
            </div>

            <div className="hero-bio-col hero-reveal">
              <p className="hero-bio">{profile.intro[lang]}</p>
              <div className="hero-links">
                <a className="swiss-action-primary" href="#works">
                  <span>{t('مرور نمونه‌کارها', 'Explore work')}</span>
                  <ArrowDown size={15} />
                </a>
                <a className="swiss-action-link" href={profile.resume} target="_blank" rel="noopener">
                  <span>{t('رزومهٔ فارسی', 'Persian résumé')}</span>
                  <span className="action-tag" lang="en">PDF</span>
                  <ArrowDiagonal size={14} className="action-icon" />
                </a>
                <a className="swiss-action-link" href="#contact">
                  <span>{t('گفت‌وگوی همکاری', 'Get in touch')}</span>
                  <ArrowForward size={14} className="action-icon" />
                </a>
              </div>
            </div>
          </div>
        </section>

        <ProjectGallery
          categoryId={categoryId}
          lang={lang}
          onCategoryChange={selectCategory}
          openProject={openProject}
        />

        <div className="swiss-shell">
          <Services lang={lang} />
        </div>

        <section className="swiss-about reveal-section" id="about" aria-labelledby="about-title">
          <div className="swiss-shell">
            <div className="swiss-section-head">
              <div>
                <span className="swiss-section-index">
                  {t('۰۳ / رویکرد و پیشینه', '03 / Approach & background')}
                </span>
                <h2 id="about-title">{t('رویکرد و تجربه', 'Approach and experience')}</h2>
              </div>
              <a className="swiss-action-link" href={profile.resume} target="_blank" rel="noopener">
                <span>{t('مشاهدهٔ کامل رزومه', 'View full résumé')}</span>
                <span className="action-tag" lang="en">PDF</span>
                <ArrowDiagonal size={14} className="action-icon" />
              </a>
            </div>

            <div className="pillars-grid">
              {pillars.map((item) => (
                <article className="pillar-item" key={item.num}>
                  <span className="pillar-num">{item.num}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="swiss-contact reveal-section" id="contact" aria-labelledby="contact-title">
          <div className="swiss-shell">
            <div className="swiss-section-head swiss-contact-head">
              <div>
                <span className="swiss-section-index">{t('۰۴ / تماس و همکاری', '04 / Contact')}</span>
                <h2 id="contact-title">{t('گفت‌وگو دربارهٔ همکاری', 'Discuss collaboration')}</h2>
              </div>
            </div>

            <div className="swiss-email-band">
              <a className="contact-email" href={`mailto:${profile.email}`} dir="ltr">
                {profile.email}
              </a>
              <button
                type="button"
                className={`swiss-copy-btn${emailCopied ? ' is-copied' : ''}`}
                onClick={copyEmail}
              >
                {emailCopied && <CheckIcon size={14} />}
                <span>{emailCopied ? t('کپی شد', 'Copied') : t('کپی نشانی ایمیل', 'Copy email')}</span>
              </button>
            </div>
            <p className="copy-status" role="status" aria-live="polite">
              {emailStatus}
            </p>

            <div className="swiss-contact-grid">
              <article className="swiss-contact-col">
                <span className="pillar-num">{t('مسیر ۰۱', 'Track 01')}</span>
                <h3>{t('همکاری شغلی', 'Employment')}</h3>
                <p>
                  {t(
                    'برای بررسی فرصت‌های طراحی محصول، اطلاعات تیم، محصول و مسئولیت‌های نقش را ارسال کنید.',
                    'For product design opportunities, please share information about the team, the product and the responsibilities of the role.',
                  )}
                </p>
                <a
                  className="swiss-action-link swiss-contact-cta"
                  href={`mailto:${profile.email}?subject=${encodeURIComponent(
                    t('همکاری شغلی — علی شیخ‌زاده', 'Employment — Ali Sheykhzade'),
                  )}`}
                >
                  <span>{t('ایمیل دربارهٔ فرصت شغلی', 'Email about a design role')}</span>
                  <ArrowDiagonal size={14} className="action-icon" />
                </a>
              </article>

              <article className="swiss-contact-col">
                <span className="pillar-num">{t('مسیر ۰۲', 'Track 02')}</span>
                <h3>{t('همکاری پروژه‌ای', 'Project collaboration')}</h3>
                <p>
                  {t(
                    'برای بررسی زمینهٔ همکاری، نوع محصول، مسئلهٔ اصلی و مرحلهٔ فعلی پروژه را در ایمیل شرح دهید.',
                    'To discuss a potential collaboration, please describe the product, the principal challenge and the current stage of the project.',
                  )}
                </p>
                <a
                  className="swiss-action-link swiss-contact-cta"
                  href={`mailto:${profile.email}?subject=${encodeURIComponent(
                    t('گفت‌وگو دربارهٔ پروژه', 'Project conversation'),
                  )}`}
                >
                  <span>{t('ایمیل دربارهٔ پروژه', 'Email about a project')}</span>
                  <ArrowDiagonal size={14} className="action-icon" />
                </a>
              </article>
            </div>

            <div className="contact-links">
              <a href={profile.linkedin} target="_blank" rel="noopener" lang="en">
                <span>LinkedIn</span>
                <ArrowDiagonal size={14} className="action-icon" />
              </a>
              <a href={profile.dribbble} target="_blank" rel="noopener" lang="en">
                <span>Dribbble</span>
                <ArrowDiagonal size={14} className="action-icon" />
              </a>
              <a className="contact-phone" href={`tel:${profile.phone}`} dir="ltr">
                <bdi dir="ltr">{formatPhone(profile.phone, fa)}</bdi>
              </a>
            </div>
          </div>
        </section>

        <footer className="site-footer swiss-shell">
          <span>
            {profile.name[lang]} — {t('طراح محصول', 'Product designer')}
          </span>
          <span className="footer-year">© {formatNumber(2026, fa)}</span>
        </footer>
      </main>

      <ProjectDialog
        project={byId.get(activeId)}
        category={categoryByProject.get(activeId)}
        lang={lang}
        onClose={closeProject}
        navigate={navigateProject}
      />
    </div>
  );
}
