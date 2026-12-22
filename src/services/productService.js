import { backendClient, normalizeHttpError } from './httpClient';
import { mapProduct } from '../utils/productMapper';
import {
  ALLOWED_CATEGORY_SLUGS,
  ELECTRONICS_CATEGORIES,
} from '../config/categories';

const DEFAULT_PAGE_SIZE = 6;
export const PRICE_MIN_LIMIT = 5000;
export const PRICE_MAX_LIMIT = 100000;

const BACKEND_SORT_MAP = {
  popularity: 'rating-desc',
  'rating-desc': 'rating-desc',
  'price-asc': 'price-asc',
  'price-desc': 'price-desc',
  'name-asc': 'name-asc',
  newest: 'newest',
};

function buildFacets(products) {
  const categoryCounts = {};
  for (const cat of ELECTRONICS_CATEGORIES) {
    categoryCounts[cat.slug] = 0;
  }

  const brandMap = new Map();
  for (const item of products) {
    if (Object.prototype.hasOwnProperty.call(categoryCounts, item.category)) {
      categoryCounts[item.category] += 1;
    }
    if (item.brand) {
      brandMap.set(item.brand, (brandMap.get(item.brand) || 0) + 1);
    }
  }

  const brandFacets = Array.from(brandMap.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const ratingThresholds = [4.5, 4, 3, 2];
  const ratingFacets = ratingThresholds.map((threshold) => ({
    threshold,
    count: products.filter((item) => (item.rating ?? 0) >= threshold).length,
  }));

  return { categoryCounts, brandFacets, ratingFacets };
}

/**
 * Fetches available electronics categories from the backend.
 */
export async function getCategories({ signal } = {}) {
  const { data } = await backendClient.get('/categories', { signal });
  const list = data?.data?.categories;
  return Array.isArray(list) ? list.map((c) => c.slug) : [];
}

/**
 * Fetches electronics products from the NOVA STORE backend (/api/products).
 */
export async function getProducts({
  q = '',
  categories = [],
  brands = [],
  minPrice,
  maxPrice,
  minRating,
  sort = 'popularity',
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
  signal,
} = {}) {
  const safePage = Math.max(1, Math.floor(Number(page) || 1));
  const safeLimit = Math.max(1, Math.floor(Number(pageSize) || DEFAULT_PAGE_SIZE));
  const backendSort = BACKEND_SORT_MAP[sort] || 'newest';

  const params = {
    page: safePage,
    limit: safeLimit,
    sort: backendSort,
  };

  if (q.trim()) params.search = q.trim();
  if (categories.length === 1) params.category = categories[0];
  if (brands.length === 1) params.brand = brands[0];
  if (minPrice !== undefined && Number(minPrice) > 0) params.minPrice = Number(minPrice);
  if (maxPrice !== undefined && Number(maxPrice) > 0) params.maxPrice = Number(maxPrice);
  if (minRating !== undefined && Number(minRating) > 0) params.minRating = Number(minRating);

  try {
    const [listRes, facetRes] = await Promise.all([
      backendClient.get('/products', { params, signal }),
      backendClient.get('/products', { params: { limit: 100 }, signal }),
    ]);

    const rawProducts = listRes?.data?.data?.products ?? [];
    const pagination = listRes?.data?.data?.pagination ?? {};
    const items = rawProducts.map(mapProduct).filter(Boolean);

    const allMapped = (facetRes?.data?.data?.products ?? []).map(mapProduct).filter(Boolean);
    const facets = buildFacets(allMapped);

    const total = Number(pagination.total) || items.length;
    const totalPages = Math.max(1, Number(pagination.totalPages) || 1);

    return {
      items,
      total,
      skip: (safePage - 1) * safeLimit,
      limit: safeLimit,
      page: Number(pagination.page) || safePage,
      totalPages,
      facets,
    };
  } catch (error) {
    if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
      throw normalizeHttpError(error);
    }
    throw normalizeHttpError(error);
  }
}

/**
 * Fetches a single product by backend ID from GET /api/products/:id.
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

  try {
    const response = await backendClient.get(`/products/${numericId}`, { signal });
    const rawProduct = response?.data?.data?.product;
    const mapped = mapProduct(rawProduct);

    if (!mapped || rawProduct?.is_active === false) {
      throw {
        message: 'This product is currently unavailable.',
        status: 404,
        code: 'NOT_FOUND',
        isAborted: false,
      };
    }

    return mapped;
  } catch (error) {
    if (error?.code === 'INVALID_ID' || error?.code === 'NOT_FOUND') {
      throw error;
    }
    if (error?.response?.status === 404) {
      throw {
        message: 'This product is currently unavailable or not found.',
        status: 404,
        code: 'NOT_FOUND',
        isAborted: false,
      };
    }
    throw normalizeHttpError(error);
  }
}

/**
 * Returns 4 featured electronics products from the NOVA STORE backend.
 */
export async function getFeaturedElectronics({ signal } = {}) {
  try {
    const response = await backendClient.get('/products', {
      params: { limit: 4, sort: 'rating-desc' },
      signal,
    });
    const rawProducts = response?.data?.data?.products ?? [];
    return rawProducts.map(mapProduct).filter(Boolean).slice(0, 4);
  } catch (error) {
    if (error?.name === 'CanceledError' || error?.code === 'ERR_CANCELED') {
      throw normalizeHttpError(error);
    }
    throw normalizeHttpError(error);
  }
}

export { ALLOWED_CATEGORY_SLUGS };
