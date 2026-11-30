import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function useGalleryMotion(scope, lang, categoryId) {
  // Global scroll progress, hero parallax, and section reveals
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        // 1. Header scroll progress hairline
        gsap.fromTo(
          '.header-progress',
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: document.documentElement,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.25,
            },
          },
        );

        // 2. Hero staggered entrance
        gsap.from('.hero-reveal', {
          opacity: 0,
          y: 26,
          duration: 0.72,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
        });

        // 3. Differential hero parallax on scroll
        gsap.to('.hero-headline-col', {
          yPercent: -8,
          ease: 'none',
          scrollTrigger: {
            trigger: '.swiss-hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });

        gsap.to('.hero-bio-col', {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: '.swiss-hero',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });

        // 4. Scroll-triggered section reveals
        gsap.utils.toArray('.reveal-section').forEach((section) => {
          gsap.from(section, {
            opacity: 0,
            y: 30,
            duration: 0.7,
            ease: 'power3.out',
            clearProps: 'opacity,transform',
            scrollTrigger: {
              trigger: section,
              start: 'top 88%',
              once: true,
            },
          });
        });

        // 5. Approach pillars stagger
        gsap.from('.pillar-item', {
          opacity: 0,
          y: 22,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power2.out',
          clearProps: 'opacity,transform',
          scrollTrigger: {
            trigger: '.pillars-grid',
            start: 'top 85%',
            once: true,
          },
        });
      });

      return () => media.revert();
    },
    { scope, dependencies: [lang], revertOnUpdate: true },
  );

  // Gallery-specific parallax, staggered reveal, and interactive hover micro-parallax
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      const cleanups = [];

      media.add('(prefers-reduced-motion: no-preference)', () => {
        const cells = gsap.utils.toArray('.swiss-cell');
        if (!cells.length) return;

        // Crisp wave entrance when switching categories or loading
        gsap.from(cells, {
          opacity: 0,
          y: 28,
          duration: 0.58,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'opacity,transform',
        });

        // Multi-speed vertical parallax per cell & inner UI screen
        cells.forEach((cell, idx) => {
          const isOffset = cell.classList.contains('swiss-cell--offset');
          const screen = cell.querySelector('.cover-art__screen');
          const detail = cell.querySelector('.cover-art__detail');
          const mobileScreens = cell.querySelectorAll('.cover-art__mobile-screen');

          if (isOffset) {
            gsap.fromTo(
              cell.querySelector('.swiss-cell-inner'),
              { y: 26 },
              {
                y: -26,
                ease: 'none',
                scrollTrigger: {
                  trigger: cell,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.75,
                },
              },
            );
          }

          if (screen) {
            const shift = idx % 2 === 0 ? -16 : 16;
            gsap.fromTo(
              screen,
              { y: -shift },
              {
                y: shift,
                ease: 'none',
                scrollTrigger: {
                  trigger: cell,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.85,
                },
              },
            );
          }

          if (detail) {
            gsap.fromTo(
              detail,
              { y: 24 },
              {
                y: -24,
                ease: 'none',
                scrollTrigger: {
                  trigger: cell,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.6,
                },
              },
            );
          }

          if (mobileScreens.length) {
            mobileScreens.forEach((mob, mIdx) => {
              const dir = mIdx % 2 === 0 ? -14 : 14;
              gsap.fromTo(
                mob,
                { y: -dir },
                {
                  y: dir,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: cell,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 0.7,
                  },
                },
              );
            });
          }

          // Pointer micro-parallax on hover (desktop)
          if (window.matchMedia('(hover: hover)').matches) {
            const mediaBox = cell.querySelector('.swiss-media-frame');
            const target = screen || mediaBox;
            if (!mediaBox || !target) return;

            const onMove = (e) => {
              const rect = mediaBox.getBoundingClientRect();
              const rx = (e.clientX - rect.left) / rect.width - 0.5;
              const ry = (e.clientY - rect.top) / rect.height - 0.5;
              gsap.to(target, {
                x: rx * 10,
                scale: 1.018,
                duration: 0.35,
                ease: 'power2.out',
                overwrite: 'auto',
              });
              if (detail) {
                gsap.to(detail, {
                  x: rx * 18,
                  duration: 0.35,
                  ease: 'power2.out',
                  overwrite: 'auto',
                });
              }
            };

            const onLeave = () => {
              gsap.to(target, {
                x: 0,
                scale: 1,
                duration: 0.45,
                ease: 'power3.out',
                overwrite: 'auto',
              });
              if (detail) {
                gsap.to(detail, {
                  x: 0,
                  duration: 0.45,
                  ease: 'power3.out',
                  overwrite: 'auto',
                });
              }
            };

            mediaBox.addEventListener('mousemove', onMove);
            mediaBox.addEventListener('mouseleave', onLeave);
            cleanups.push(() => {
              mediaBox.removeEventListener('mousemove', onMove);
              mediaBox.removeEventListener('mouseleave', onLeave);
            });
          }
        });

        ScrollTrigger.refresh();
      });

      return () => {
        cleanups.forEach((fn) => fn());
        media.revert();
      };
    },
    { scope, dependencies: [lang, categoryId], revertOnUpdate: true },
  );
}
