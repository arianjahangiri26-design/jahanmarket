import { seoConfig } from '@/lib/seo/seo-config';

const siteName = 'جهان مارکت';

export function getCategoryPath(slug) {
  return slug ? `/categories/${encodeURIComponent(slug)}` : '/categories';
}

export function getCategoryUrl(slug) {
  return new URL(getCategoryPath(slug), seoConfig.siteUrl).href;
}

function cleanText(value) {
  return value?.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim() || '';
}

function getImageUrl(value) {
  if (!value?.trim()) return undefined;

  try {
    const url = new URL(value.trim(), seoConfig.siteUrl);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch {
    return undefined;
  }
}

export function buildCategoryMetadata(category, { noindex = false } = {}) {
  const title = cleanText(category?.seo?.title) || (
    category ? `خرید ${category.name} | قیمت و مقایسه محصولات` : 'دسته‌بندی محصولات'
  );
  const description = cleanText(category?.seo?.description) ||
    cleanText(category?.description) || (
      category
        ? `محصولات دستهٔ ${category.name} را در جهان مارکت ببینید و قیمت‌ها را مقایسه کنید.`
        : 'دسته‌بندی محصولات جهان مارکت را مرور کنید و به صفحهٔ هر دسته بروید.'
    );
  const url = getCategoryUrl(category?.slug);
  const image = getImageUrl(category?.image);

  return {
    title,
    description,
    alternates: { canonical: url },
    ...(noindex && { robots: { index: false, follow: true } }),
    openGraph: {
      type: 'website',
      locale: 'fa_IR',
      siteName,
      title,
      description,
      url,
      ...(image && { images: [{ url: image, alt: category.name }] }),
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title,
      description,
      ...(image && { images: [image] }),
    },
  };
}

export function getCategoryBreadcrumbs(trail) {
  return [
    { name: 'خانه', path: '/' },
    { name: 'دسته‌بندی‌ها', path: getCategoryPath() },
    ...trail.map(({ name, slug }) => ({ name, path: getCategoryPath(slug) })),
  ];
}

export function buildCategoryJsonLd(category, breadcrumbs) {
  const url = getCategoryUrl(category?.slug);
  const breadcrumbId = `${url}#breadcrumb`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${url}#webpage`,
        url,
        name: category?.name || 'دسته‌بندی محصولات',
        inLanguage: 'fa-IR',
        breadcrumb: { '@id': breadcrumbId },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': breadcrumbId,
        itemListElement: breadcrumbs.map(({ name, path }, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name,
          item: new URL(path, seoConfig.siteUrl).href,
        })),
      },
    ],
  };
}
