import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowBack, ArrowDiagonal, ArrowForward, CheckIcon, CloseIcon } from './Icons';

const number = (value, lang) =>
  new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en-US', { useGrouping: false }).format(value);

function keepTabInDialog(event) {
  if (event.key !== 'Tab') return false;
  const dialog = event.currentTarget;
  const controls = [
    ...dialog.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])'),
  ].filter((control) => control.getClientRects().length > 0);
  const first = controls[0];
  const last = controls.at(-1);
  if (!first) return false;
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus({ preventScroll: true });
    return true;
  }
  if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus({ preventScroll: true });
    return true;
  }
  return false;
}

function ImageViewer({ project, initialIndex, lang, onClose }) {
  const ref = useRef(null);
  const closeRef = useRef(null);
  const stage = useRef(null);
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(
    () => project.images[initialIndex].height / project.images[initialIndex].width > 3,
  );
  const [loadedSrc, setLoadedSrc] = useState('');
  const [failedSrc, setFailedSrc] = useState('');
  const fa = lang === 'fa';
  const t = (f, e) => (fa ? f : e);
  const image = project.images[index];
  const title = project[fa ? 'nameFa' : 'nameEn'];
  const changeImage = (step) =>
    setIndex((value) => (value + step + project.images.length) % project.images.length);

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    return () => dialog.close();
  }, []);

  useLayoutEffect(() => {
    setZoomed(project.images[index].height / project.images[index].width > 3);
    stage.current?.scrollTo(0, 0);
  }, [index]);

  const toggleZoom = () => {
    setZoomed((value) => !value);
    stage.current?.scrollTo(0, 0);
  };

  return (
    <dialog
      ref={ref}
      className="image-viewer"
      aria-labelledby="image-viewer-title"
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
      onClick={(event) => {
        event.stopPropagation();
        if (event.target !== ref.current) return;
        const box = ref.current.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        ) {
          onClose();
        }
      }}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (keepTabInDialog(event)) return;
        if (event.altKey || event.ctrlKey || event.metaKey || zoomed) return;
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          const step = event.key === 'ArrowRight' ? (fa ? -1 : 1) : fa ? 1 : -1;
          changeImage(step);
        }
      }}
    >
      <header className="image-viewer-header">
        <div className="image-viewer-heading">
          <h3 id="image-viewer-title">
            <bdi>{title}</bdi>
          </h3>
          <span>
            {t('نمای ', 'View ')}
            {number(index + 1, lang)}
            {t(' از ', ' of ')}
            {number(project.images.length, lang)}
          </span>
        </div>
        <button ref={closeRef} className="detail-close" type="button" onClick={onClose}>
          <span>{t('بستن تصویر', 'Close image')}</span>
          <CloseIcon size={14} />
        </button>
      </header>
      <div className="image-viewer-tools">
        <button type="button" aria-pressed={zoomed} onClick={toggleZoom}>
          {zoomed ? t('متناسب با صفحه', 'Fit to screen') : t('اندازهٔ اصلی', 'Original size')}
        </button>
        <a href={image.src} target="_blank" rel="noopener noreferrer">
          <span>{t('باز کردن فایل اصلی', 'Open original file')}</span>
          <ArrowDiagonal size={14} />
        </a>
      </div>
      <div
        ref={stage}
        className={`image-viewer-stage${zoomed ? ' is-zoomed' : ''}`}
        tabIndex={0}
        aria-label={t(
          'ناحیهٔ تصویر؛ برای بررسی جزئیات اسکرول کنید.',
          'Image area; scroll to inspect details.',
        )}
        aria-busy={loadedSrc !== image.src && failedSrc !== image.src}
      >
        {failedSrc === image.src ? (
          <p role="alert" className="media-feedback">
            {t(
              'تصویر بارگذاری نشد. می‌توانید فایل اصلی را باز کنید.',
              'The image could not be loaded. You can open the original file.',
            )}
          </p>
        ) : (
          <>
            {loadedSrc !== image.src && (
              <p role="status" className="media-feedback">
                {t('در حال بارگذاری تصویر…', 'Loading image…')}
              </p>
            )}
            <img
              key={image.src}
              src={image.src}
              alt={t(`طرح ${title}، نمای ${number(index + 1, lang)}`, `${title}, view ${index + 1}`)}
              width={image.width}
              height={image.height}
              style={{ '--original-width': `${image.width}px` }}
              onLoad={() => setLoadedSrc(image.src)}
              onError={() => setFailedSrc(image.src)}
            />
          </>
        )}
      </div>
      <footer className="image-viewer-footer">
        {project.images.length > 1 ? (
          <>
            <button type="button" onClick={() => changeImage(-1)}>
              <ArrowBack size={14} />
              <span>{t('نمای قبلی', 'Previous view')}</span>
            </button>
            <span role="status" className="viewer-counter">
              {number(index + 1, lang)} / {number(project.images.length, lang)}
            </span>
            <button type="button" onClick={() => changeImage(1)}>
              <span>{t('نمای بعدی', 'Next view')}</span>
              <ArrowForward size={14} />
            </button>
          </>
        ) : (
          <span>
            {zoomed
              ? t('برای دیدن نمای کلی، متناسب با صفحه را انتخاب کنید.', 'Choose Fit to screen to see the overview.')
              : t('برای بررسی جزئیات، اندازهٔ اصلی را انتخاب کنید.', 'Choose Original size to inspect the details.')}
          </span>
        )}
      </footer>
    </dialog>
  );
}

function MediaPreview({ image, title, index, lang, onOpen }) {
  const [failed, setFailed] = useState(false);
  const fa = lang === 'fa';
  const t = (f, e) => (fa ? f : e);
  const label = t(`نمای ${number(index + 1, lang)}`, `View ${index + 1}`);
  const isLong = image.height / image.width > 3;
  return (
    <figure className={`detail-image${isLong ? ' detail-image--long' : ''}`} id={`detail-image-${index}`}>
      {failed ? (
        <div className="media-feedback">
          <p role="alert">{t('پیش‌نمایش تصویر بارگذاری نشد.', 'The image preview could not be loaded.')}</p>
          <a href={image.src} target="_blank" rel="noopener noreferrer">
            <span>{t('باز کردن فایل اصلی', 'Open original file')}</span>
            <ArrowDiagonal size={14} />
          </a>
        </div>
      ) : (
        <button
          type="button"
          className="detail-image-button"
          onClick={(event) => onOpen(index, event.currentTarget)}
          aria-haspopup="dialog"
          aria-label={t(`بزرگ‌نمایی ${title}، ${label}`, `Enlarge ${title}, ${label}`)}
        >
          <span className="detail-preview-window">
            <img
              src={image.src}
              width={image.width}
              height={image.height}
              alt={t(`طرح ${title}، ${label}`, `${title}, ${label}`)}
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
              onError={() => setFailed(true)}
            />
          </span>
          <span className="detail-image-open" aria-hidden="true">
            <span>{t('بررسی تصویر با وضوح کامل', 'Inspect full image')}</span>
            <ArrowDiagonal size={14} />
          </span>
        </button>
      )}
      <figcaption>
        <span>
          {label}
          {isLong ? t(' · ابتدای صفحهٔ بلند', ' · Top of a long page') : ''}
        </span>
        <span>{t('بزرگ‌نمایی در همین پنجره', 'Full image and zoom in this dialog')}</span>
      </figcaption>
    </figure>
  );
}

export function ProjectDialog({ project, category, lang, onClose, navigate }) {
  const ref = useRef(null);
  const closeButton = useRef(null);
  const viewerTrigger = useRef(null);
  const [copyStatus, setCopyStatus] = useState('');
  const [copied, setCopied] = useState(false);
  const [viewIndex, setViewIndex] = useState(null);
  const [activeJump, setActiveJump] = useState(0);
  const fa = lang === 'fa';
  const t = (f, e) => (fa ? f : e);
  const local = (value) => value?.[lang] || '';
  const title = project?.[fa ? 'nameFa' : 'nameEn'];
  const id = project?.id;
  const isOpen = Boolean(project);
  const order = category?.projects;
  const index = order?.indexOf(id);
  const role = local(project?.role || project?.roleDraft);
  const status = local(project?.status || project?.facts?.status || project?.statusDraft);
  const incompleteRole = !project?.role && Boolean(project?.roleDraft);
  const incompleteStatus = !project?.status && !project?.facts?.status && Boolean(project?.statusDraft);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const dialog = ref.current;
    dialog.showModal();
    document.body.classList.add('has-dialog');
    return () => {
      dialog.close();
      document.body.classList.remove('has-dialog');
    };
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!ref.current) return;
    ref.current.scrollTop = 0;
    closeButton.current?.focus({ preventScroll: true });
    setViewIndex(null);
    setActiveJump(0);
    setCopyStatus('');
    setCopied(false);
  }, [id]);

  useEffect(() => {
    if (!copyStatus) return;
    const timer = setTimeout(() => {
      setCopyStatus('');
      setCopied(false);
    }, 3500);
    return () => clearTimeout(timer);
  }, [copyStatus]);

  if (!project) return null;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
      setCopyStatus(t('پیوند پروژه کپی شد.', 'Project link copied.'));
    } catch {
      setCopied(false);
      setCopyStatus(
        t('پیوند پروژه را از نوار نشانی مرورگر کپی کنید.', 'Copy the project link from the address bar.'),
      );
    }
  };

  const closeViewer = () => {
    setViewIndex(null);
    requestAnimationFrame(() =>
      (viewerTrigger.current?.isConnected ? viewerTrigger.current : closeButton.current)?.focus({
        preventScroll: true,
      }),
    );
  };

  return (
    <dialog
      ref={ref}
      className="project-dialog project-dialog--reviewed"
      aria-labelledby="project-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== ref.current) return;
        const box = ref.current.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        ) {
          onClose();
        }
      }}
      onKeyDown={(event) => {
        if (keepTabInDialog(event)) return;
        if (
          event.defaultPrevented ||
          viewIndex !== null ||
          event.target.closest('video,input,textarea,select') ||
          event.altKey ||
          event.metaKey ||
          event.ctrlKey
        ) {
          return;
        }
        if (['ArrowLeft', 'ArrowRight'].includes(event.key)) {
          event.preventDefault();
          const step = event.key === 'ArrowRight' ? (fa ? -1 : 1) : fa ? 1 : -1;
          navigate(order[(index + step + order.length) % order.length]);
        }
      }}
    >
      <header className="dialog-toolbar">
        <div className="dialog-toolbar-meta">
          <span className="dialog-cat-label">{category.title[lang]}</span>
          <strong title={title}>
            <bdi>{title}</bdi>
          </strong>
        </div>
        <button type="button" ref={closeButton} className="detail-close" onClick={onClose}>
          <span>{t('بستن', 'Close')}</span>
          <CloseIcon size={14} />
        </button>
      </header>
      <div className="dialog-inner">
        <section className="project-overview" aria-labelledby="project-title">
          <div className="project-intro-meta">
            <p className="secondary">{project[fa ? 'typeFa' : 'typeEn']}</p>
            {project.badge?.[lang] && <span className="swiss-badge">{project.badge[lang]}</span>}
          </div>
          <h2 id="project-title">
            <bdi>{title}</bdi>
          </h2>
          <p className="project-summary">{project[fa ? 'descriptionFa' : 'descriptionEn']}</p>
          {(role || status) && (
            <div className="project-meta-grid">
              {role && (
                <section className="project-role">
                  <h3>
                    {t('نقش من', 'My role')}
                    {incompleteRole && (
                      <span className="incomplete-badge">{t('اطلاعات ناکامل', 'Incomplete')}</span>
                    )}
                  </h3>
                  <p>{role}</p>
                </section>
              )}
              {status && (
                <section className="project-status-block">
                  <h3>
                    {t('وضعیت', 'Status')}
                    {incompleteStatus && (
                      <span className="incomplete-badge">{t('اطلاعات ناکامل', 'Incomplete')}</span>
                    )}
                  </h3>
                  <p>{status}</p>
                </section>
              )}
            </div>
          )}
          {(incompleteRole || incompleteStatus) && (
            <p className="draft-note">
              {t(
                'بخش‌های دارای بج، پیش‌نویس مبتنی بر نمونه‌کار هستند و به تأیید نیاز دارند.',
                'Badged sections are drafts based on the portfolio material and need confirmation.',
              )}
            </p>
          )}
          <div className="project-actions">
            {project.website && (
              <a
                className="project-site-link"
                href={project.website.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  {project.website.kind === 'application'
                    ? t('ورود به سامانه', 'Open application')
                    : t('مشاهدهٔ سایت فعلی', 'Visit current website')}
                </span>
                <ArrowDiagonal size={14} />
              </a>
            )}
            <button type="button" className="project-copy-link" onClick={copyLink}>
              {copied && <CheckIcon size={14} />}
              <span>{copied ? t('پیوند کپی شد', 'Link copied') : t('کپی پیوند پروژه', 'Copy project link')}</span>
            </button>
            <span className="copy-status" role="status" aria-live="polite">
              {copyStatus}
            </span>
          </div>
        </section>

        <section className="project-media" aria-labelledby="project-media-title">
          <div className="project-media-heading">
            <h3 id="project-media-title">{t('نماهای پروژه', 'Project views')}</h3>
            <span className="media-view-count">
              {number(project.images.length, lang)}{' '}
              {t('نما', project.images.length === 1 ? 'view' : 'views')}
            </span>
          </div>
          {project.images.length > 1 && (
            <nav className="media-jump-links" aria-label={t('انتخاب نمای پروژه', 'Choose project view')}>
              {project.images.map((image, i) => (
                <button
                  key={image.src}
                  type="button"
                  aria-current={activeJump === i ? 'true' : undefined}
                  onClick={() => {
                    setActiveJump(i);
                    document.getElementById(`detail-image-${i}`)?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    });
                  }}
                >
                  {t('نمای ', 'View ')}
                  {number(i + 1, lang)}
                </button>
              ))}
            </nav>
          )}
          <MediaPreview
            key={project.images[0].src}
            image={project.images[0]}
            title={title}
            index={0}
            lang={lang}
            onOpen={(i, trigger) => {
              viewerTrigger.current = trigger;
              setViewIndex(i);
            }}
          />
          {project.facts && (
            <div className="project-facts">
              <section>
                <h3>{t('مسئلهٔ طراحی', 'Design context')}</h3>
                <p>{local(project.facts.problem)}</p>
              </section>
              <section className="fact-wide">
                <h3>{t('ساختار و جزئیات رابط', 'Structure and interface details')}</h3>
                <ul>
                  {project.facts.observations.map((item, i) => (
                    <li key={i}>{local(item)}</li>
                  ))}
                </ul>
              </section>
            </div>
          )}
          {project.images.slice(1).map((image, i) => (
            <MediaPreview
              key={image.src}
              image={image}
              title={title}
              index={i + 1}
              lang={lang}
              onOpen={(next, trigger) => {
                viewerTrigger.current = trigger;
                setViewIndex(next);
              }}
            />
          ))}
        </section>
        <footer className="project-pagination">
          <button type="button" onClick={() => navigate(order[(index - 1 + order.length) % order.length])}>
            <ArrowBack size={14} />
            <span>{t('پروژهٔ قبلی', 'Previous project')}</span>
          </button>
          <span className="pagination-counter">
            {number(index + 1, lang)}
            {t(' از ', ' of ')}
            {number(order.length, lang)}
          </span>
          <button type="button" onClick={() => navigate(order[(index + 1) % order.length])}>
            <span>{t('پروژهٔ بعدی', 'Next project')}</span>
            <ArrowForward size={14} />
          </button>
        </footer>
      </div>
      {viewIndex !== null && (
        <ImageViewer key={id} project={project} initialIndex={viewIndex} lang={lang} onClose={closeViewer} />
      )}
    </dialog>
  );
}
