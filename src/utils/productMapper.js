import { getCategoryLabel } from '../config/categories.js';

/**
 * Inline SVG data URI used as a local fallback image without network retries.
 */
export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">' +
      '<rect width="400" height="300" fill="#f4f8ff"/>' +
      '<rect x="140" y="90" width="120" height="90" rx="10" fill="#dbe4f0"/>' +
      '<circle cx="175" cy="122" r="10" fill="#1b4b8a"/>' +
      '<path d="M150 168 L188 134 L212 154 L232 140 L250 168 Z" fill="#1d5bbf"/>' +
      '<text x="200" y="216" text-anchor="middle" font-family="Arial, sans-serif" font-size="14" fill="#1b4b8a">Image Unavailable</text>' +
    '</svg>'
  );

function toFiniteNumber(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function normalizeColors(rawColors) {
  if (!Array.isArray(rawColors)) {
    return [];
  }
  return rawColors
    .map((color) => {
      if (typeof color === 'string' && color.trim()) {
        const name = color.trim();
        return { name, hex: name.toLowerCase() };
      }
      if (color && typeof color === 'object' && typeof color.name === 'string' && color.name.trim()) {
        return {
          name: color.name.trim(),
          hex: typeof color.hex === 'string' && color.hex.trim() ? color.hex.trim() : '#cbd5e1',
          ...(typeof color.image === 'string' && color.image.trim() ? { image: color.image.trim() } : {}),
        };
      }
      return null;
    })
    .filter(Boolean);
}

function normalizeVariants(rawVariants, fallbackStock) {
  if (!Array.isArray(rawVariants)) {
    return [];
  }
  return rawVariants
    .map((variant) => {
      if (!variant || typeof variant !== 'object') {
        return null;
      }
      const storage =
        typeof variant.storage === 'string' && variant.storage.trim()
          ? variant.storage.trim()
          : typeof variant.label === 'string' && variant.label.trim()
            ? variant.label.trim()
            : '';
      if (!storage) {
        return null;
      }
      const price = toFiniteNumber(variant.price);
      const originalPrice = toFiniteNumber(variant.originalPrice);
      const rawDiscount = toFiniteNumber(variant.discountPercent ?? variant.discountPercentage);
      const stock = toFiniteNumber(variant.stock);

      return {
        storage,
        ...(price !== null ? { price } : {}),
        ...(originalPrice !== null && originalPrice > 0 ? { originalPrice } : {}),
        ...(rawDiscount !== null && rawDiscount > 0 ? { discountPercent: Math.round(rawDiscount) } : {}),
        stock: stock !== null ? Math.max(0, Math.floor(stock)) : fallbackStock,
      };
    })
    .filter(Boolean);
}

function buildSpecifications(raw, { category, brand, stock }) {
  if (Array.isArray(raw.specifications) && raw.specifications.length > 0) {
    const mapped = raw.specifications
      .filter((spec) => spec && typeof spec.label === 'string' && spec.label.trim() && spec.value !== undefined && spec.value !== null && String(spec.value).trim() !== '')
      .map((spec) => ({
        label: spec.label.trim(),
        value: String(spec.value).trim(),
      }));
    if (mapped.length > 0) {
      return mapped;
    }
  }

  const specs = [];
  if (brand) {
    specs.push({ label: 'Brand', value: brand });
  }
  if (category && category !== 'uncategorized') {
    specs.push({ label: 'Category', value: getCategoryLabel(category) });
  }
  if (typeof raw.sku === 'string' && raw.sku.trim()) {
    specs.push({ label: 'SKU', value: raw.sku.trim() });
  }
  if (typeof raw.availabilityStatus === 'string' && raw.availabilityStatus.trim()) {
    specs.push({ label: 'Availability', value: raw.availabilityStatus.trim() });
  } else {
    specs.push({ label: 'Availability', value: stock > 0 ? 'In Stock' : 'Out of Stock' });
  }
  if (typeof raw.warrantyInformation === 'string' && raw.warrantyInformation.trim()) {
    specs.push({ label: 'Warranty', value: raw.warrantyInformation.trim() });
  }
  if (typeof raw.shippingInformation === 'string' && raw.shippingInformation.trim()) {
    specs.push({ label: 'Shipping', value: raw.shippingInformation.trim() });
  }
  if (typeof raw.returnPolicy === 'string' && raw.returnPolicy.trim()) {
    specs.push({ label: 'Return Policy', value: raw.returnPolicy.trim() });
  }
  const weight = toFiniteNumber(raw.weight);
  if (weight !== null && weight > 0) {
    specs.push({ label: 'Weight', value: `${weight} g` });
  }
  if (raw.dimensions && typeof raw.dimensions === 'object') {
    const w = toFiniteNumber(raw.dimensions.width);
    const h = toFiniteNumber(raw.dimensions.height);
    const d = toFiniteNumber(raw.dimensions.depth);
    if (w !== null && h !== null && d !== null) {
      specs.push({ label: 'Dimensions', value: `${w} × ${h} × ${d} cm` });
    }
  }
  return specs;
}

function parseImages(rawImages) {
  let list = rawImages;
  if (typeof rawImages === 'string') {
    try {
      list = JSON.parse(rawImages);
    } catch {
      list = [];
    }
  }
  if (!Array.isArray(list)) {
    return [];
  }
  return Array.from(
    new Set(
      list
        .filter((src) => typeof src === 'string' && src.trim().length > 0)
        .map((src) => src.trim())
    )
  );
}

/**
 * Normalizes a backend (or API) product payload into the NOVA STORE model.
 */
export function mapProduct(raw) {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const images = parseImages(raw.images);
  const rawThumbnail =
    typeof raw.thumbnail === 'string' && raw.thumbnail.trim() ? raw.thumbnail.trim() : null;
  const rawImageUrl =
    typeof raw.image_url === 'string' && raw.image_url.trim() ? raw.image_url.trim() : null;

  const image = rawThumbnail || images[0] || rawImageUrl || null;
  const thumbnail = image || FALLBACK_PRODUCT_IMAGE;

  const reviews = Array.isArray(raw.reviews)
    ? raw.reviews.map((rev, idx) => {
        const reviewerName =
          typeof rev.reviewer_name === 'string' && rev.reviewer_name.trim()
            ? rev.reviewer_name.trim()
            : typeof rev.reviewerName === 'string' && rev.reviewerName.trim()
              ? rev.reviewerName.trim()
              : typeof rev.author === 'string' && rev.author.trim()
                ? rev.author.trim()
                : 'Anonymous';
        return {
          id: rev.id || idx + 1,
          reviewerName,
          author: reviewerName,
          rating: Number.isFinite(Number(rev.rating)) ? Number(rev.rating) : 0,
          comment: typeof rev.comment === 'string' ? rev.comment : '',
          date:
            typeof rev.created_at === 'string'
              ? rev.created_at
              : typeof rev.date === 'string'
                ? rev.date
                : '',
        };
      })
    : [];

  const category =
    typeof raw.category === 'string'
      ? raw.category.trim()
      : typeof raw.category?.slug === 'string' && raw.category.slug.trim()
        ? raw.category.slug.trim()
        : 'uncategorized';
  const brand = typeof raw.brand === 'string' && raw.brand.trim() ? raw.brand.trim() : undefined;
  const price = toFiniteNumber(raw.price);
  const rawOriginalPrice = toFiniteNumber(raw.originalPrice ?? raw.compare_at_price);
  const originalPrice =
    rawOriginalPrice !== null && rawOriginalPrice > 0 ? rawOriginalPrice : undefined;
  const rawDiscount = toFiniteNumber(raw.discountPercent ?? raw.discountPercentage);
  let discountPercent =
    rawDiscount !== null && rawDiscount > 0 ? Math.round(rawDiscount) : undefined;
  if (
    discountPercent === undefined &&
    originalPrice !== undefined &&
    price !== null &&
    originalPrice > price
  ) {
    discountPercent = Math.round(((originalPrice - price) / originalPrice) * 100);
  }

  const stock = Number.isFinite(Number(raw.stock)) ? Math.max(0, Math.floor(Number(raw.stock))) : 0;
  const rating = toFiniteNumber(raw.rating ?? raw.rating_average);
  const reviewCount = toFiniteNumber(
    raw.reviewCount ?? raw.rating_count ?? raw.totalReviews ?? raw.reviewsCount
  );
  const sku = typeof raw.sku === 'string' && raw.sku.trim() ? raw.sku.trim() : undefined;
  const availabilityStatus =
    typeof raw.availabilityStatus === 'string' && raw.availabilityStatus.trim()
      ? raw.availabilityStatus.trim()
      : undefined;
  const warrantyInformation =
    typeof raw.warrantyInformation === 'string' && raw.warrantyInformation.trim()
      ? raw.warrantyInformation.trim()
      : undefined;
  const shippingInformation =
    typeof raw.shippingInformation === 'string' && raw.shippingInformation.trim()
      ? raw.shippingInformation.trim()
      : undefined;
  const returnPolicy =
    typeof raw.returnPolicy === 'string' && raw.returnPolicy.trim()
      ? raw.returnPolicy.trim()
      : undefined;
  const weight = toFiniteNumber(raw.weight);
  const dimensions =
    raw.dimensions &&
    typeof raw.dimensions === 'object' &&
    toFiniteNumber(raw.dimensions.width) !== null &&
    toFiniteNumber(raw.dimensions.height) !== null &&
    toFiniteNumber(raw.dimensions.depth) !== null
      ? {
          width: toFiniteNumber(raw.dimensions.width),
          height: toFiniteNumber(raw.dimensions.height),
          depth: toFiniteNumber(raw.dimensions.depth),
        }
      : undefined;
  const tags = Array.isArray(raw.tags)
    ? raw.tags.filter((t) => typeof t === 'string' && t.trim()).map((t) => t.trim())
    : [];

  const highlights = Array.isArray(raw.highlights)
    ? raw.highlights.filter((item) => typeof item === 'string' && item.trim()).map((item) => item.trim())
    : [];

  const colors = normalizeColors(raw.colors);
  const variants = normalizeVariants(raw.variants, stock);
  const specifications = buildSpecifications(raw, { category, brand, stock });

  const productName =
    typeof raw.name === 'string' && raw.name.trim()
      ? raw.name.trim()
      : typeof raw.title === 'string' && raw.title.trim()
        ? raw.title.trim()
        : 'Untitled Product';

  return {
    id: Number(raw.id),
    name: productName,
    description: typeof raw.description === 'string' ? raw.description.trim() : '',
    category,
    brand,
    ...(sku ? { sku } : {}),
    ...(availabilityStatus ? { availabilityStatus } : {}),
    ...(warrantyInformation ? { warrantyInformation } : {}),
    ...(shippingInformation ? { shippingInformation } : {}),
    ...(returnPolicy ? { returnPolicy } : {}),
    ...(weight !== null && weight > 0 ? { weight } : {}),
    ...(dimensions ? { dimensions } : {}),
    ...(tags.length > 0 ? { tags } : {}),
    price,
    ...(originalPrice !== undefined ? { originalPrice } : {}),
    ...(discountPercent !== undefined ? { discountPercent } : {}),
    currency:
      typeof raw.currency === 'string' && raw.currency.trim()
        ? raw.currency.trim().toUpperCase()
        : 'INR',
    rating: rating !== null ? rating : undefined,
    reviewCount: reviewCount !== null ? Math.max(0, Math.floor(reviewCount)) : reviews.length,
    stock,
    image: thumbnail,
    thumbnail,
    images: images.length > 0 ? images : [thumbnail],
    highlights,
    colors,
    variants,
    specifications,
    reviews,
    source: 'api',
  };
}

/**
 * Normalizes a DummyJSON product list envelope into { items, total, skip, limit }.
 */
export function mapProductList(payload) {
  const rawProducts = Array.isArray(payload?.products) ? payload.products : [];
  const items = rawProducts.map(mapProduct).filter(Boolean);

  return {
    items,
    total: Number.isFinite(Number(payload?.total)) ? Number(payload.total) : items.length,
    skip: Number.isFinite(Number(payload?.skip)) ? Number(payload.skip) : 0,
    limit: Number.isFinite(Number(payload?.limit)) ? Number(payload.limit) : items.length,
  };
}

/**
 * Safe image onError handler that applies the local fallback once without retry loops.
 */
export function handleImageError(event) {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied === 'true') {
    return;
  }
  img.dataset.fallbackApplied = 'true';
  img.src = FALLBACK_PRODUCT_IMAGE;
}
