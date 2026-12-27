import { useEffect, useRef, useState } from 'react';
import art from './service-art.json';
import { CloseIcon, PlusIcon } from './Icons';

const services = [
  {
    id: 'websites',
    title: ['طراحی وب‌سایت', 'Website design'],
    summary: [
      'هماهنگی ساختار محتوا، هویت بصری و مسیرهای ارتباط.',
      'Aligning content structure, visual identity and contact paths.',
    ],
    detail: [
      [
        'ساختار صفحه، سلسله‌مراتب محتوا و زبان بصری را متناسب با موضوع وب‌سایت تنظیم می‌کنم. معرفی محصول، توضیح خدمات و مسیرهای ارتباط در چارچوب یک روایت منسجم طراحی می‌شوند.',
        'خوانایی متن، نمایش تصاویر و رفتار رابط در اندازه‌های مختلف صفحه، بخشی از جزئیات طراحی هستند. خروجی با توجه به نیازهای پیاده‌سازی و همکاری با تیم توسعه تنظیم می‌شود.',
      ],
      [
        'I structure pages, content hierarchy and visual language around the purpose of the website. Product introductions, service descriptions and contact paths form a coherent narrative.',
        'Text legibility, image presentation and responsive interface behavior are part of the design specification. The design is prepared with implementation requirements and development collaboration in mind.',
      ],
    ],
  },
  {
    id: 'products',
    title: ['طراحی محصول', 'Product design'],
    summary: [
      'ساختار اطلاعات و مسیرهای کار، همراه با جزئیات رابط.',
      'Information structure and task flows, carried through to interface details.',
    ],
    detail: [
      [
        'در طراحی ابزارهای کاری، ساختار اطلاعات، توالی اقدام‌ها و دسترسی به قابلیت‌های اصلی را در ارتباط با یکدیگر بررسی می‌کنم. فهرست‌ها، فرم‌ها، داشبوردها و صفحه‌های جزئیات بر اساس همین منطق شکل می‌گیرند.',
        'حالت‌های خالی، بارگذاری و خطا و همچنین حجم اطلاعات، در طراحی رابط در نظر گرفته می‌شوند. تصمیم‌ها با توجه به بازخورد تیم محصول و محدودیت‌های فنی بازبینی می‌شوند.',
      ],
      [
        'I consider information structure, action sequences and access to primary capabilities as connected parts of an operational product. Lists, forms, dashboards and detail views follow this logic.',
        'Empty, loading and error states are considered alongside the volume of information. Design decisions are reviewed in relation to product-team feedback and technical constraints.',
      ],
    ],
  },
  {
    id: 'systems',
    title: ['سیستم طراحی', 'Design systems'],
    summary: [
      'زبان مشترک برای اجزا، الگوها و رفتار رابط.',
      'A shared language for components, patterns and interface behavior.',
    ],
    detail: [
      [
        'الگوهای تکرارشونده، اجزای رابط و حالت‌های آن‌ها را بر اساس صفحه‌های واقعی محصول سازمان‌دهی می‌کنم. این ساختار، ارتباط میان بخش‌های محصول را در سطح طراحی مشخص می‌کند.',
        'نقش رنگ، تایپوگرافی، فاصله‌گذاری و رفتار اجزا در یک چارچوب مشترک تعریف می‌شود. این چارچوب مبنای ادامهٔ طراحی و هماهنگی با تیم توسعه قرار می‌گیرد.',
      ],
      [
        'I organize recurring patterns, interface components and their states around actual product screens. This structure defines the design relationships between different areas of the product.',
        'Color, typography, spacing and component behavior are defined within a shared framework that supports ongoing design and collaboration with development.',
      ],
    ],
  },
  {
    id: 'prototyping',
    title: ['پروتوتایپ تعاملی', 'Interactive prototyping'],
    summary: [
      'بررسی مسیرها و رفتار محصول پیش از پیاده‌سازی.',
      'Examining product flows and behavior before implementation.',
    ],
    detail: [
      [
        'با اتصال صفحه‌ها و حالت‌های اصلی، مسیر استفاده از محصول را در قالب یک نمونهٔ تعاملی ارائه می‌کنم. این نمونه امکان بررسی توالی اقدام‌ها و گفت‌وگو دربارهٔ تصمیم‌های طراحی را فراهم می‌کند.',
        'میزان جزئیات پروتوتایپ با هدف بررسی تنظیم می‌شود. دامنهٔ آن می‌تواند از مسیر اصلی کار تا رفتار یک کنترل، پنل یا گذار میان حالت‌ها را در بر گیرد.',
      ],
      [
        'I connect primary screens and states to present the product flow as an interactive prototype. It provides a basis for examining action sequences and discussing design decisions.',
        'The level of detail is determined by the question being explored. The scope may cover the primary task flow, a specific control, a panel or a transition between states.',
      ],
    ],
  },
  {
    id: 'interaction',
    title: ['طراحی تعامل', 'Interaction design'],
    summary: [
      'رفتار سنجیدهٔ کنترل‌ها، بازخوردها و گذارهای رابط.',
      'Considered controls, feedback and interface transitions.',
    ],
    detail: [
      [
        'رفتار کنترل‌ها، بازخورد اقدام‌ها و گذار میان حالت‌ها را همراه با ساختار صفحه طراحی می‌کنم. بازشدن یک پنل یا تغییر وضعیت تماس باید با منطق کار و انتظار کاربر هماهنگ باشد.',
        'حرکت، حالت فوکوس، دسترسی با صفحه‌کلید و رفتار در صفحه‌های کوچک، در تعریف جزئیات تعامل لحاظ می‌شوند. تصمیم‌ها با توجه به کاربرد رابط و شرایط پیاده‌سازی تنظیم می‌شوند.',
      ],
      [
        'I design controls, action feedback and state transitions alongside the structure of the screen. Opening a panel or changing a call state should follow the task logic and user expectations.',
        'Motion, focus states, keyboard access and behavior on smaller screens are considered within the interaction specification. Decisions reflect the purpose of the interface and implementation requirements.',
      ],
    ],
  },
  {
    id: 'redesign',
    title: ['بازطراحی تجربه', 'Experience redesign'],
    summary: [
      'بازبینی ساختار، مسیرها و الگوهای محصول موجود.',
      'Reviewing the structure, flows and patterns of an existing product.',
    ],
    detail: [
      [
        'بازطراحی را با بررسی رابط موجود، مسیرهای استفاده و محدودیت‌های محصول آغاز می‌کنم. بازخورد پشتیبانی و فروش و نیازهای تیم محصول، مبنای شناخت مسئله و تعیین اولویت‌ها قرار می‌گیرند.',
        'ساختار اطلاعات و الگوهای مشترک بازبینی می‌شوند تا بخش‌های محصول در چارچوبی منسجم قرار گیرند. دامنهٔ تغییرها با توجه به نیاز کاربران و شرایط تیم طراحی و توسعه تعیین می‌شود.',
      ],
      [
        'I begin redesign work by reviewing the existing interface, usage flows and product constraints. Support and sales feedback, alongside product-team requirements, inform the problem definition and priorities.',
        'Information structure and shared patterns are reviewed to bring product areas into a coherent framework. The scope of change reflects user needs and the circumstances of the design and development teams.',
      ],
    ],
  },
];

function RedesignDiagram() {
  return (
    <div className="redesign-diagram">
      <div className="redesign-pane redesign-pane--before">
        <span className="rd-bar rd-bar--w70" />
        <span className="rd-bar rd-bar--w45" />
        <div className="rd-messy-row">
          <span className="rd-chip rd-chip--sm" />
          <span className="rd-chip rd-chip--lg" />
        </div>
        <span className="rd-bar rd-bar--w85" />
      </div>
      <span className="redesign-arrow" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path
            d="M3.5 8H12.5M12.5 8L9 4.5M12.5 8L9 11.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <div className="redesign-pane redesign-pane--after">
        <span className="rd-head" />
        <div className="rd-clean-grid">
          <span className="rd-tile rd-tile--primary" />
          <span className="rd-tile" />
        </div>
        <div className="rd-clean-bars">
          <span className="rd-line rd-line--strong" />
          <span className="rd-line" />
        </div>
      </div>
    </div>
  );
}

function ServiceArt({ index }) {
  if (index === 5) {
    return (
      <div className="service-art service-art--5" aria-hidden="true" dir="ltr">
        <RedesignDiagram />
      </div>
    );
  }
  return (
    <div
      className={`service-art service-art--${index}`}
      aria-hidden="true"
      dir="ltr"
      dangerouslySetInnerHTML={{ __html: art[index] }}
    />
  );
}

export function Services({ lang }) {
  const [active, setActive] = useState(null);
  const dialog = useRef(null);
  const close = useRef(null);
  const opener = useRef(null);
  const locale = lang === 'fa' ? 0 : 1;
  const service = active === null ? null : services[active];

  const dismiss = () => {
    setActive(null);
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    if (active === null) return;
    const modal = dialog.current;
    modal.showModal();
    document.body.classList.add('has-dialog');
    close.current?.focus({ preventScroll: true });
    return () => {
      modal.close();
      document.body.classList.remove('has-dialog');
    };
  }, [active]);

  return (
    <section className="services-section reveal-section" id="what-i-do" aria-labelledby="services-title">
      <div className="swiss-section-head">
        <div>
          <span className="swiss-section-index">
            {locale === 0 ? '۰۲ / حوزه‌های طراحی' : '02 / Design disciplines'}
          </span>
          <h2 id="services-title">{locale === 0 ? 'حوزه‌های طراحی' : 'Design disciplines'}</h2>
        </div>
        <p className="swiss-section-lead">
          {locale === 0
            ? 'از معماری اطلاعات و پروتوتایپ تعاملی تا تدوین سیستم طراحی و بازطراحی تجربهٔ محصولات موجود.'
            : 'From information architecture and interactive prototyping to design systems and experience redesign.'}
        </p>
      </div>

      <div className="services-grid">
        {services.map((item, index) => (
          <article className="service-card" key={item.id}>
            <button
              type="button"
              className="service-card-trigger"
              aria-haspopup="dialog"
              aria-label={
                locale === 0
                  ? `مشاهدهٔ توضیحات ${item.title[locale]}`
                  : `View details of ${item.title[locale]}`
              }
              onClick={(event) => {
                opener.current = event.currentTarget;
                setActive(index);
              }}
            >
              <div className="service-card-top">
                <span className="service-num" aria-hidden="true">
                  {new Intl.NumberFormat(locale === 0 ? 'fa-IR' : 'en-US', {
                    minimumIntegerDigits: 2,
                  }).format(index + 1)}
                </span>
                <span className="service-expand-mark" aria-hidden="true">
                  <PlusIcon size={14} />
                </span>
              </div>
              <ServiceArt index={index} />
              <div className="service-copy">
                <h3>{item.title[locale]}</h3>
                <p>{item.summary[locale]}</p>
              </div>
            </button>
          </article>
        ))}
      </div>

      {service ? (
        <dialog
          ref={dialog}
          className="service-dialog"
          aria-labelledby="service-dialog-title"
          onKeyDown={(event) => {
            if (event.key === 'Tab') {
              event.preventDefault();
              close.current?.focus();
            }
          }}
          onCancel={(event) => {
            event.preventDefault();
            dismiss();
          }}
          onClick={(event) => {
            if (event.target !== dialog.current) return;
            const rect = event.currentTarget.getBoundingClientRect();
            if (
              event.clientX < rect.left ||
              event.clientX > rect.right ||
              event.clientY < rect.top ||
              event.clientY > rect.bottom
            ) {
              dismiss();
            }
          }}
        >
          <div className="service-dialog-head">
            <span className="service-num" aria-hidden="true">
              {new Intl.NumberFormat(locale === 0 ? 'fa-IR' : 'en-US', {
                minimumIntegerDigits: 2,
              }).format(active + 1)}
            </span>
            <button
              type="button"
              className="detail-close service-close-btn"
              ref={close}
              aria-label={locale === 0 ? 'بستن توضیحات' : 'Close details'}
              onClick={dismiss}
            >
              <span>{locale === 0 ? 'بستن' : 'Close'}</span>
              <CloseIcon size={14} />
            </button>
          </div>
          <ServiceArt index={active} />
          <h3 id="service-dialog-title">{service.title[locale]}</h3>
          <p className="service-dialog-summary">{service.summary[locale]}</p>
          <div className="service-description">
            {service.detail[locale].map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </dialog>
      ) : null}
    </section>
  );
}
