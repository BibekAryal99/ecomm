import { APP_NAME } from './constants.js';
import { formatPrice } from './helpers.js';

export function setPageTitle(title) {
  if (!title) return;
  const fullTitle = `${title} | ${APP_NAME}`;
  document.title = fullTitle;
}

export function setMetaDescription(description) {
  if (!description) return;
  const existing = document.querySelector('meta[name="description"]');
  if (existing) {
    existing.setAttribute('content', description);
  } else {
    const meta = document.createElement('meta');
    meta.setAttribute('name', 'description');
    meta.setAttribute('content', description);
    document.head.appendChild(meta);
  }
}

export function setMetaKeywords(keywords) {
  if (!keywords) return;
  const value = Array.isArray(keywords) ? keywords.join(', ') : keywords;
  const existing = document.querySelector('meta[name="keywords"]');
  if (existing) {
    existing.setAttribute('content', value);
  } else {
    const meta = document.createElement('meta');
    meta.setAttribute('name', 'keywords');
    meta.setAttribute('content', value);
    document.head.appendChild(meta);
  }
}

export function setMetaOG(title, description, image, url) {
  const ogTags = {
    'og:title': title,
    'og:description': description,
    'og:image': image,
    'og:url': url || window.location.href,
    'og:type': 'website',
    'og:site_name': APP_NAME,
  };

  for (const [property, content] of Object.entries(ogTags)) {
    if (!content) continue;
    const existing = document.querySelector(`meta[property="${property}"]`);
    if (existing) {
      existing.setAttribute('content', content);
    } else {
      const meta = document.createElement('meta');
      meta.setAttribute('property', property);
      meta.setAttribute('content', content);
      document.head.appendChild(meta);
    }
  }
}

export function setMetaTwitter(title, description, image) {
  const twitterTags = {
    'twitter:card': 'summary_large_image',
    'twitter:title': title,
    'twitter:description': description,
    'twitter:image': image,
  };

  for (const [name, content] of Object.entries(twitterTags)) {
    if (!content) continue;
    const existing = document.querySelector(`meta[name="${name}"]`);
    if (existing) {
      existing.setAttribute('content', content);
    } else {
      const meta = document.createElement('meta');
      meta.setAttribute('name', name);
      meta.setAttribute('content', content);
      document.head.appendChild(meta);
    }
  }
}

export function setCanonical(url) {
  if (!url) return;
  const existing = document.querySelector('link[rel="canonical"]');
  if (existing) {
    existing.setAttribute('href', url);
  } else {
    const link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    link.setAttribute('href', url);
    document.head.appendChild(link);
  }
}

export function generateProductSchema(product) {
  if (!product) return null;

  const schema = {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    sku: product.sku || product.id,
    mpn: String(product.id),
    image: product.image,
    category: product.category,
    brand: product.brand ? {
      '@type': 'Brand',
      name: product.brand,
    } : undefined,
    offers: {
      '@type': 'Offer',
      url: `${window.location.origin}/products/${product.id}`,
      priceCurrency: 'USD',
      price: product.price,
      priceValidUntil: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      itemCondition: 'https://schema.org/NewCondition',
      availability: 'https://schema.org/InStock',
      seller: {
        '@type': 'Organization',
        name: APP_NAME,
      },
    },
    aggregateRating: product.rating ? {
      '@type': 'AggregateRating',
      ratingValue: product.rating.rate || 0,
      reviewCount: product.rating.count || 0,
    } : undefined,
  };

  Object.keys(schema).forEach(key => {
    if (schema[key] === undefined) delete schema[key];
  });

  return schema;
}

export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: APP_NAME,
    url: window.location.origin,
    logo: `${window.location.origin}/assets/images/logo.png`,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+1-800-ELITE',
      contactType: 'customer service',
      email: 'support@eliteelectronics.com',
    },
    sameAs: [
      'https://facebook.com/eliteelectronics',
      'https://twitter.com/eliteelec',
      'https://instagram.com/eliteelectronics',
    ],
  };
}

export function generateBreadcrumbSchema(items) {
  if (!items || items.length === 0) return null;

  const itemListElement = items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url || `${window.location.origin}${item.path || ''}`,
  }));

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement,
  };
}

export function generateReviewSchema(reviews) {
  if (!reviews || reviews.length === 0) return null;

  return reviews.map(review => ({
    '@context': 'https://schema.org',
    '@type': 'Review',
    reviewRating: {
      '@type': 'Rating',
      ratingValue: review.rating || 5,
      bestRating: 5,
    },
    author: {
      '@type': 'Person',
      name: review.author || 'Anonymous',
    },
    datePublished: review.date || new Date().toISOString(),
    reviewBody: review.text || '',
    itemReviewed: review.productName ? {
      '@type': 'Product',
      name: review.productName,
    } : undefined,
  }));
}

export function generateFAQSchema(faqs) {
  if (!faqs || faqs.length === 0) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function injectStructuredData(schema) {
  if (!schema) return;
  const script = document.createElement('script');
  script.setAttribute('type', 'application/ld+json');
  script.textContent = JSON.stringify(schema, null, 0);
  document.head.appendChild(script);
}

export function updateMetaTags(seoData) {
  if (!seoData) return;

  if (seoData.title) setPageTitle(seoData.title);
  if (seoData.description) setMetaDescription(seoData.description);
  if (seoData.keywords) setMetaKeywords(seoData.keywords);
  if (seoData.ogTitle || seoData.ogDescription || seoData.ogImage || seoData.ogUrl) {
    setMetaOG(
      seoData.ogTitle || seoData.title,
      seoData.ogDescription || seoData.description,
      seoData.ogImage || seoData.image,
      seoData.ogUrl || seoData.url
    );
  }
  if (seoData.twitterTitle || seoData.twitterDescription || seoData.twitterImage) {
    setMetaTwitter(
      seoData.twitterTitle || seoData.title,
      seoData.twitterDescription || seoData.description,
      seoData.twitterImage || seoData.image
    );
  }
  if (seoData.canonicalUrl) setCanonical(seoData.canonicalUrl);
  if (seoData.structuredData) injectStructuredData(seoData.structuredData);
}

export function generateProductPageSEO(product) {
  if (!product) return;

  setPageTitle(product.name);
  setMetaDescription(
    product.description ? product.description.slice(0, 155) : `Shop ${product.name} at ${APP_NAME}`
  );
  setMetaKeywords([product.name, product.category, product.brand, 'electronics'].filter(Boolean));
  setMetaOG(
    product.name,
    product.description?.slice(0, 155),
    product.image,
    `${window.location.origin}/products/${product.id}`
  );
  setMetaTwitter(product.name, product.description?.slice(0, 155), product.image);
  setCanonical(`${window.location.origin}/products/${product.id}`);
  injectStructuredData(generateProductSchema(product));
}

export function removeExistingMetaTags() {
  document.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"], meta[name="description"], meta[name="keywords"]').forEach(el => el.remove());
  document.querySelectorAll('script[type="application/ld+json"]').forEach(el => el.remove());
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.remove();
}
