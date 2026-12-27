import { useEffect } from 'react';

export function useGalleryMotion(scope, lang, categoryId) {
  // Zero-dependency scroll progress hairline + IntersectionObserver section reveals.
  useEffect(() => {
    const root = scope.current;
    if (!root) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const progressEl = root.querySelector('.header-progress');
    const sections = [...root.querySelectorAll('.reveal-section')];

    let frame = 0;
    const updateProgress = () => {
      frame = 0;
      if (!progressEl) return;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressEl.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      sections.forEach((section) => section.classList.add('is-revealed'));
      return () => {
        if (frame) cancelAnimationFrame(frame);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
    );

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        section.classList.add('is-revealed');
      } else {
        observer.observe(section);
      }
    });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      observer.disconnect();
    };
  }, [scope, lang]);

  // Recalculate progress bar when switching category tabs changes document height
  useEffect(() => {
    const root = scope.current;
    if (!root) return;
    const progressEl = root.querySelector('.header-progress');
    if (!progressEl) return;
    const frame = requestAnimationFrame(() => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressEl.style.transform = `scaleX(${ratio})`;
    });
    return () => cancelAnimationFrame(frame);
  }, [scope, categoryId]);
}
