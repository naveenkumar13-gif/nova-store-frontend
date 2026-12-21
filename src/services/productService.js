import { httpClient, normalizeHttpError } from './httpClient';
import { mapProduct, mapProductList } from '../utils/productMapper';
import {
  ALLOWED_CATEGORY_SLUGS,
  getCategoryLabel,
  isAllowedElectronicsCategory,
} from '../config/categories';

const DEFAULT_PAGE_SIZE = 12;

function compareProducts(a, b, sortKey) {
  let cmp;
  switch (sortKey) {
    case 'price-asc':
      cmp = a.price - b.price;
      break;
    case 'price-desc':
      cmp = b.price - a.price;
      break;
    case 'name-asc':
      cmp = a.name.localeCompare(b.name);
      break;
    case 'name-desc':
      cmp = b.name.localeCompare(a.name);
      break;
    case 'rating-desc':
      cmp = (b.rating ?? 0) - (a.rating ?? 0);
      break;
    default:
      cmp = 0;
  }
  return cmp !== 0 ? cmp : a.id - b.id;
}

/**
 * Fetches available categories from DummyJSON and restricts them to
 * the configured electronics categories in canonical order.
 */
export async function getCategories({ signal } = {}) {
  try {
    const response = await httpClient.get('/products/category-list', { signal });
    const apiCategories = Array.isArray(response.data) ? response.data : [];
    const allowedSet = new Set(
      apiCategories.filter((slug) => isAllowedElectronicsCategory(slug))
    );

    if (allowedSet.size === 0) {
      return [...ALLOWED_CATEGORY_SLUGS];
    }

    return ALLOWED_CATEGORY_SLUGS.filter((slug) => allowedSet.has(slug));
  } catch (error) {
    throw normalizeHttpError(error);
  }
}

/**
 * Fetches electronics-only products and applies search, category filtering,
 * deterministic sorting, and pagination across the full electronics dataset.
 */
export async function getProducts(
  { q = '', category = '', sort = '', page = 1, pageSize = DEFAULT_PAGE_SIZE, signal } = {}
) {
  const trimmedQuery = q.trim();
  const trimmedCategory = category.trim().toLowerCase();
  const safePage = Math.max(1, Math.floor(Number(page) || 1));
  const safeLimit = Math.max(1, Math.floor(Number(pageSize) || DEFAULT_PAGE_SIZE));

  if (trimmedCategory && !isAllowedElectronicsCategory(trimmedCategory)) {
    return {
      items: [],
      total: 0,
      skip: 0,
      limit: safeLimit,
      page: 1,
      totalPages: 1,
    };
  }

  try {
    const targetCategories = trimmedCategory ? [trimmedCategory] : ALLOWED_CATEGORY_SLUGS;

    const responses = await Promise.all(
      targetCategories.map((slug) =>
        httpClient.get(`/products/category/${encodeURIComponent(slug)}`, {
          params: { limit: 0 },
          signal,
        })
      )
    );

    const electronicsItems = responses
      .flatMap((res) => mapProductList(res.data).items)
      .filter((item) => isAllowedElectronicsCategory(item.category));

    const filtered = trimmedQuery
      ? electronicsItems.filter((item) => {
          const lowerQuery = trimmedQuery.toLowerCase();
          const categoryLabel = getCategoryLabel(item.category).toLowerCase();
          return (
            item.name.toLowerCase().includes(lowerQuery) ||
            item.description.toLowerCase().includes(lowerQuery) ||
            (item.brand && item.brand.toLowerCase().includes(lowerQuery)) ||
            item.category.toLowerCase().includes(lowerQuery) ||
            categoryLabel.includes(lowerQuery)
          );
        })
      : electronicsItems;

    const sorted = [...filtered].sort((a, b) => compareProducts(a, b, sort));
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
    };
  } catch (error) {
    throw normalizeHttpError(error);
  }
}

/**
 * Fetches a single product by ID and enforces the electronics-only restriction.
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
    return product;
  } catch (error) {
    if (error?.code === 'INVALID_ID' || error?.code === 'NOT_FOUND') {
      throw error;
    }
    throw normalizeHttpError(error);
  }
}

/**
 * Fetches curated featured electronics for the Home page.
 */
export async function getFeaturedElectronics(
  categories = ALLOWED_CATEGORY_SLUGS,
  { limitPerCategory = 1, signal } = {}
) {
  const allowedTargets = categories.filter((slug) => isAllowedElectronicsCategory(slug));
  if (allowedTargets.length === 0) {
    return [];
  }

  try {
    const responses = await Promise.all(
      allowedTargets.map((cat) =>
        httpClient.get(`/products/category/${encodeURIComponent(cat)}`, {
          params: { limit: limitPerCategory },
          signal,
        })
      )
    );
    return responses
      .flatMap((res) => mapProductList(res.data).items)
      .filter((item) => isAllowedElectronicsCategory(item.category));
  } catch (error) {
    throw normalizeHttpError(error);
  }
}
