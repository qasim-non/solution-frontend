import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://solvixapp.com';
const BRAND_NAME = 'حلول برمجية';
const SOCIAL_IMAGE = `${SITE_URL}/logo.jpeg`;

type PageMetadata = {
  title: string;
  description: string;
};

const INDEXABLE_PAGES: Record<string, PageMetadata> = {
  '/': {
    title: 'حلول برمجية | تطوير المواقع والأنظمة وتطبيقات الجوال',
    description:
      'نحوّل أفكارك إلى حلول رقمية احترافية؛ نصمّم ونطوّر مواقع وأنظمة ويب وتطبيقات جوال وبرامج سطح مكتب، بتجربة استخدام واضحة وجودة هندسية تناسب احتياجات أعمالك.',
  },
  '/services': {
    title: 'خدمات تطوير البرمجيات | حلول برمجية',
    description:
      'اكتشف خدمات حلول برمجية في تطوير المواقع وأنظمة الويب وتطبيقات الجوال وبرامج سطح المكتب، مع تصميم واجهات وتجربة استخدام تلائم طبيعة مشروعك.',
  },
  '/developer-network': {
    title: 'شبكة المطورين والفرص التقنية | حلول برمجية',
    description:
      'انضم إلى شبكة مطوري حلول برمجية وشارك في تنفيذ مشاريع تقنية في مجالات المواقع والتطبيقات والأنظمة، مع فرص تعاون مرنة عن بُعد.',
  },
  '/contact': {
    title: 'تواصل معنا | حلول برمجية',
    description:
      'هل لديك فكرة أو مشروع تقني؟ تواصل مع حلول برمجية لمناقشة احتياجاتك في تطوير المواقع والأنظمة وتطبيقات الجوال، وسنساعدك في تحديد الخطوة المناسبة.',
  },
};

const PRIVATE_PAGE_TITLES: Record<string, string> = {
  '/login': 'تسجيل دخول الإدارة | حلول برمجية',
  '/dashboard': 'لوحة الإدارة | حلول برمجية',
  '/request': 'إرسال طلب مشروع | حلول برمجية',
  '/success': 'تأكيد الطلب | حلول برمجية',
  '/join-developer': 'تسجيل المطورين | حلول برمجية',
};

function upsertMeta(
  attribute: 'name' | 'property',
  key: string,
  content: string,
): void {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  );

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }

  element.setAttribute('content', content);
}

function setCanonical(url: string | null): void {
  const current = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );

  if (!url) {
    current?.remove();
    return;
  }

  const canonical =
    current ?? document.head.appendChild(document.createElement('link'));

  canonical.setAttribute('rel', 'canonical');
  canonical.setAttribute('href', url);
}

export function SeoManager(): null {
  const { pathname } = useLocation();

  useEffect(() => {
    const page = INDEXABLE_PAGES[pathname];
    const isIndexable = Boolean(page);
    const title =
      page?.title ??
      PRIVATE_PAGE_TITLES[pathname] ??
      (pathname.startsWith('/dashboard/')
        ? 'لوحة الإدارة | حلول برمجية'
        : `صفحة غير عامة | ${BRAND_NAME}`);
    const description =
      page?.description ??
      'هذه الصفحة مخصصة لإتمام الطلبات أو للاستخدام الداخلي، وليست صفحة تسويقية عامة.';
    const canonicalUrl = isIndexable
      ? new URL(pathname, SITE_URL).toString()
      : null;

    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
    document.title = title;

    upsertMeta('name', 'description', description);
    upsertMeta(
      'name',
      'robots',
      isIndexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow',
    );
    setCanonical(canonicalUrl);

    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', BRAND_NAME);
    upsertMeta('property', 'og:locale', 'ar_AR');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:image', SOCIAL_IMAGE);
    upsertMeta('property', 'og:image:type', 'image/jpeg');
    upsertMeta('property', 'og:image:alt', 'شعار حلول برمجية');

    if (canonicalUrl) {
      upsertMeta('property', 'og:url', canonicalUrl);
    } else {
      upsertMeta('property', 'og:url', SITE_URL);
    }

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', SOCIAL_IMAGE);
    upsertMeta('name', 'twitter:image:alt', 'شعار حلول برمجية');
  }, [pathname]);

  return null;
}
