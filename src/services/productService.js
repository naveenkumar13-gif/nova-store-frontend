import { httpClient, normalizeHttpError } from './httpClient';
import { mapProduct, mapProductList } from '../utils/productMapper';
import {
  ALLOWED_CATEGORY_SLUGS,
  DUMMYJSON_ELECTRONICS_SLUGS,
  ELECTRONICS_CATEGORIES,
  getCategoryLabel,
  isAllowedElectronicsCategory,
} from '../config/categories';

const DEFAULT_PAGE_SIZE = 6;
const USD_TO_INR_RATE = 83;
const CACHE_TTL_MS = 5 * 60 * 1000;
export const PRICE_MIN_LIMIT = 5000;
export const PRICE_MAX_LIMIT = 100000;

let catalogCache = null;
const productByIdCache = new Map();

function convertUsdToInr(amount) {
  return Math.max(
    PRICE_MIN_LIMIT,
    Math.min(PRICE_MAX_LIMIT, Math.round(amount * USD_TO_INR_RATE))
  );
}

function normalizeApiItemToInr(item) {
  const isAlreadyInr = item.currency === 'INR';
  const inrPrice =
    item.price === null || item.price === undefined
      ? null
      : isAlreadyInr
        ? item.price
        : convertUsdToInr(item.price);

  let inrOriginalPrice;
  if (typeof item.originalPrice === 'number' && item.originalPrice > 0) {
    inrOriginalPrice = isAlreadyInr ? item.originalPrice : convertUsdToInr(item.originalPrice);
  } else if (
    typeof inrPrice === 'number' &&
    inrPrice > 0 &&
    typeof item.discountPercent === 'number' &&
    item.discountPercent > 0 &&
    item.discountPercent < 100
  ) {
    const computedOriginal = Math.round(inrPrice / (1 - item.discountPercent / 100));
    if (computedOriginal > inrPrice) {
      inrOriginalPrice = computedOriginal;
    }
  }

  const normalizedVariants = Array.isArray(item.variants)
    ? item.variants.map((variant) => ({
        ...variant,
        ...(typeof variant.price === 'number'
          ? { price: isAlreadyInr ? variant.price : convertUsdToInr(variant.price) }
          : {}),
        ...(typeof variant.originalPrice === 'number'
          ? {
              originalPrice: isAlreadyInr
                ? variant.originalPrice
                : convertUsdToInr(variant.originalPrice),
            }
          : {}),
      }))
    : [];

  // Map DummyJSON mobile-accessories into audio / wearables / mobile-accessories
  let resolvedCategory = item.category;
  const lowerTitle = item.name.toLowerCase();
  if (item.category === 'mobile-accessories') {
    if (
      lowerTitle.includes('airpod') ||
      lowerTitle.includes('earphone') ||
      lowerTitle.includes('headphone') ||
      lowerTitle.includes('speaker') ||
      lowerTitle.includes('homepod') ||
      lowerTitle.includes('echo')
    ) {
      resolvedCategory = 'audio';
    } else if (lowerTitle.includes('watch')) {
      resolvedCategory = 'wearables';
    }
  }

  const reviewCount =
    typeof item.reviewCount === 'number' && item.reviewCount >= 0
      ? item.reviewCount
      : item.reviews?.length || 0;
  const reviewCountLabel =
    reviewCount > 0
      ? reviewCount >= 1000
        ? `${(reviewCount / 1000).toFixed(1)}k`
        : String(reviewCount)
      : undefined;

  return {
    ...item,
    category: resolvedCategory,
    price: inrPrice,
    ...(inrOriginalPrice !== undefined ? { originalPrice: inrOriginalPrice } : {}),
    variants: normalizedVariants,
    currency: 'INR',
    reviewCount,
    ...(reviewCountLabel ? { reviewCountLabel } : {}),
    popularity: Math.round((item.rating || 4.0) * 18),
  };
}

function compareProducts(a, b, sortKey) {
  let cmp;
  switch (sortKey) {
    case 'price-asc':
      cmp = (a.price ?? 0) - (b.price ?? 0);
      break;
    case 'price-desc':
      cmp = (b.price ?? 0) - (a.price ?? 0);
      break;
    case 'rating-desc':
      cmp = (b.rating ?? 0) - (a.rating ?? 0);
      break;
    case 'name-asc':
      cmp = a.name.localeCompare(b.name);
      break;
    case 'name-desc':
      cmp = b.name.localeCompare(a.name);
      break;
    case 'popularity':
    default:
      cmp = (b.popularity ?? 0) - (a.popularity ?? 0);
      break;
  }
  return cmp !== 0 ? cmp : a.id - b.id;
}

async function fetchFullElectronicsDataset(signal) {
  if (catalogCache && Date.now() < catalogCache.expiresAt) {
    return catalogCache.data;
  }

  const results = await Promise.allSettled(
    DUMMYJSON_ELECTRONICS_SLUGS.map((slug) =>
      httpClient.get(`/products/category/${encodeURIComponent(slug)}`, {
        params: { limit: 0 },
        signal,
      })
    )
  );

  const apiItems = [];
  for (const res of results) {
    if (res.status === 'fulfilled') {
      const mapped = mapProductList(res.value.data).items
        .filter((item) => isAllowedElectronicsCategory(item.category))
        .map(normalizeApiItemToInr);
      apiItems.push(...mapped);
    } else if (res.reason?.name === 'CanceledError' || res.reason?.code === 'ERR_CANCELED') {
      throw normalizeHttpError(res.reason);
    }
  }

  if (apiItems.length > 0) {
    catalogCache = {
      data: apiItems,
      expiresAt: Date.now() + CACHE_TTL_MS,
    };
  }

  return apiItems;
}

function matchesSearch(item, lowerQuery) {
  if (!lowerQuery) return true;
  const categoryLabel = getCategoryLabel(item.category).toLowerCase();
  return (
    item.name.toLowerCase().includes(lowerQuery) ||
    item.description.toLowerCase().includes(lowerQuery) ||
    (item.brand && item.brand.toLowerCase().includes(lowerQuery)) ||
    item.category.toLowerCase().includes(lowerQuery) ||
    categoryLabel.includes(lowerQuery)
  );
}

/**
 * Fetches available electronics categories.
 */
export async function getCategories() {
  return ELECTRONICS_CATEGORIES.map((c) => c.slug);
}

/**
 * Fetches electronics-only products with multi-facet filtering (categories, brands,
 * price range, rating, search), dynamic facet counts, sorting, and pagination.
 */
export async function getProducts({
  q = '',
  categories = [],
  brands = [],
  minPrice = PRICE_MIN_LIMIT,
  maxPrice = PRICE_MAX_LIMIT,
  minRating = 0,
  sort = 'popularity',
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
  signal,
} = {}) {
  const lowerQuery = q.trim().toLowerCase();
  const activeCategories = categories.filter((c) => isAllowedElectronicsCategory(c));
  const activeBrands = brands.map((b) => b.trim()).filter(Boolean);
  const safeMinPrice = Math.max(0, Number(minPrice) || PRICE_MIN_LIMIT);
  const safeMaxPrice = Math.max(safeMinPrice, Number(maxPrice) || PRICE_MAX_LIMIT);
  const safeMinRating = Number(minRating) || 0;
  const safePage = Math.max(1, Math.floor(Number(page) || 1));
  const safeLimit = Math.max(1, Math.floor(Number(pageSize) || DEFAULT_PAGE_SIZE));

  try {
    const allElectronics = await fetchFullElectronicsDataset(signal);

    // Base query + price filter
    const searchFiltered = allElectronics.filter((item) => matchesSearch(item, lowerQuery));

    // Category counts (computed before category filter, respecting search + price)
    const categoryCounts = {};
    for (const cat of ELECTRONICS_CATEGORIES) {
      categoryCounts[cat.slug] = 0;
    }
    for (const item of searchFiltered) {
      if (item.price >= safeMinPrice && item.price <= safeMaxPrice) {
        if (Object.prototype.hasOwnProperty.call(categoryCounts, item.category)) {
          categoryCounts[item.category] += 1;
        }
      }
    }

    // Apply category + price filter before computing brand and rating counts
    const categoryPriceFiltered = searchFiltered.filter((item) => {
      const catOk =
        activeCategories.length === 0 || activeCategories.includes(item.category);
      const priceOk = item.price >= safeMinPrice && item.price <= safeMaxPrice;
      return catOk && priceOk;
    });

    // Brand counts
    const brandMap = new Map();
    for (const item of categoryPriceFiltered) {
      if (item.brand) {
        brandMap.set(item.brand, (brandMap.get(item.brand) || 0) + 1);
      }
    }
    const brandFacets = Array.from(brandMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

    // Rating counts (for 4.5, 4, 3, 2 & above)
    const ratingThresholds = [4.5, 4, 3, 2];
    const ratingFacets = ratingThresholds.map((threshold) => ({
      threshold,
      count: categoryPriceFiltered.filter((item) => (item.rating ?? 0) >= threshold).length,
    }));

    // Final filtered set (applying brand + rating filters)
    const finalFiltered = categoryPriceFiltered.filter((item) => {
      const brandOk =
        activeBrands.length === 0 || (item.brand && activeBrands.includes(item.brand));
      const ratingOk = safeMinRating <= 0 || (item.rating ?? 0) >= safeMinRating;
      return brandOk && ratingOk;
    });

    const sorted = [...finalFiltered].sort((a, b) => compareProducts(a, b, sort));
    const total = sorted.length;
    const totalPages = Math.max(1, Math.ceil(total / safeLimit));
    const clampedPage = Math.min(safePage, totalPages);
    const skip = (clampedPage - 1) * safeLimit;

    return {
      items: sorted.slice(skip, skip + safeLimit),
      total,
      skip,
      limit: safeLimit,
      page: clampedPage,
      totalPages,
      facets: {
        categoryCounts,
        brandFacets,
        ratingFacets,
      },
    };
  } catch (error) {
    if (error?.isAborted) {
      throw error;
    }
    throw normalizeHttpError(error);
  }
}

/**
 * Fetches a single product by ID directly from DummyJSON.
 */
export async function getProductById(id, { signal } = {}) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw {
      message: 'Invalid product ID.',
      status: 404,
      code: 'INVALID_ID',
      isAborted: false,
    };
  }

  const cached = productByIdCache.get(numericId);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.data;
  }

  try {
    const response = await httpClient.get(`/products/${numericId}`, { signal });
    const product = mapProduct(response.data);
    if (!product || !isAllowedElectronicsCategory(product.category)) {
      throw {
        message: 'Product not found in the NOVA STORE electronics catalog.',
        status: 404,
        code: 'NOT_FOUND',
        isAborted: false,
      };
    }
    const normalized = normalizeApiItemToInr(product);
    productByIdCache.set(numericId, {
      data: normalized,
      expiresAt: Date.now() + CACHE_TTL_MS,
    });
    return normalized;
  } catch (error) {
    if (error?.code === 'INVALID_ID' || error?.code === 'NOT_FOUND') {
      throw error;
    }
    throw normalizeHttpError(error);
  }
}

/**
 * Returns 4 featured electronics products fetched dynamically from DummyJSON.
 */
export async function getFeaturedElectronics({ signal } = {}) {
  try {
    const allElectronics = await fetchFullElectronicsDataset(signal);
    const preferredCategories = ['smartphones', 'laptops', 'audio', 'wearables'];
    const picked = [];
    const seenIds = new Set();

    for (const cat of preferredCategories) {
      const match = allElectronics
        .filter((item) => item.category === cat && !seenIds.has(item.id))
        .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))[0];
      if (match) {
        picked.push(match);
        seenIds.add(match.id);
      }
    }

    for (const item of allElectronics) {
      if (picked.length >= 4) break;
      if (!seenIds.has(item.id)) {
        picked.push(item);
        seenIds.add(item.id);
      }
    }

    return picked.slice(0, 4);
  } catch (error) {
    if (error?.isAborted) {
      throw error;
    }
    throw normalizeHttpError(error);
  }
}

export { ALLOWED_CATEGORY_SLUGS };
