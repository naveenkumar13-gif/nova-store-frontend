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

/**
 * Normalizes a single DummyJSON product payload into the NOVA STORE model.
 */
export function mapProduct(raw) {
  if (!raw || typeof raw !== 'object') {
    return null;
  }

  const thumbnail =
    typeof raw.thumbnail === 'string' && raw.thumbnail.trim()
      ? raw.thumbnail.trim()
      : FALLBACK_PRODUCT_IMAGE;

  const images = Array.isArray(raw.images)
    ? Array.from(
        new Set(raw.images.filter((src) => typeof src === 'string' && src.trim().length > 0))
      )
    : [];

  const reviews = Array.isArray(raw.reviews)
    ? raw.reviews.map((rev, idx) => ({
        id: rev.id || idx + 1,
        author: rev.reviewerName || rev.author || 'Verified Buyer',
        rating: Number.isFinite(Number(rev.rating)) ? Number(rev.rating) : 5,
        comment: typeof rev.comment === 'string' ? rev.comment : '',
        date: typeof rev.date === 'string' ? rev.date : '',
      }))
    : [];

  return {
    id: Number(raw.id),
    name: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Untitled Product',
    description:
      typeof raw.description === 'string' ? raw.description.trim() : '',
    category: typeof raw.category === 'string' ? raw.category.trim() : 'uncategorized',
    brand: typeof raw.brand === 'string' && raw.brand.trim() ? raw.brand.trim() : undefined,
    price: Number.isFinite(Number(raw.price)) ? Number(raw.price) : 0,
    rating: Number.isFinite(Number(raw.rating)) ? Number(raw.rating) : undefined,
    stock: Number.isFinite(Number(raw.stock)) ? Math.max(0, Math.floor(Number(raw.stock))) : 0,
    thumbnail,
    images: images.length > 0 ? images : [thumbnail],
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
