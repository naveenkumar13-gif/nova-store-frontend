import { httpClient, normalizeHttpError } from './httpClient';
import { mapProduct, mapProductList } from '../utils/productMapper';

const DEFAULT_PAGE_SIZE = 12;

const SORT_MAP = {
  'price-asc': { sortBy: 'price', order: 'asc' },
  'price-desc': { sortBy: 'price', order: 'desc' },
  'name-asc': { sortBy: 'title', order: 'asc' },
  'name-desc': { sortBy: 'title', order: 'desc' },
  'rating-desc': { sortBy: 'rating', order: 'desc' },
};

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
 * Fetches all available category slugs from DummyJSON.
 */
export async function getCategories({ signal } = {}) {
  try {
    const response = await httpClient.get('/products/category-list', { signal });
    return Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    throw normalizeHttpError(error);
  }
}

/**
 * Fetches paginated, searchable, filterable, and sortable products.
 * Uses direct API pagination/sorting for simple queries, and full-set client-side
 * filtering + sorting with deterministic ID tie-breaking when combining search + category.
 */
export async function getProducts(
  { q = '', category = '', sort = '', page = 1, pageSize = DEFAULT_PAGE_SIZE, signal } = {}
) {
  const trimmedQuery = q.trim();
  const trimmedCategory = category.trim();
  const safePage = Math.max(1, Math.floor(Number(page) || 1));
  const safeLimit = Math.max(1, Math.floor(Number(pageSize) || DEFAULT_PAGE_SIZE));
  const sortConfig = SORT_MAP[sort] || null;

  try {
    // Combined search + category: fetch full category set, filter by query, sort, then slice.
    if (trimmedQuery && trimmedCategory) {
      const response = await httpClient.get(
        `/products/category/${encodeURIComponent(trimmedCategory)}`,
        { params: { limit: 0 }, signal }
      );
      const mapped = mapProductList(response.data);
      const lowerQuery = trimmedQuery.toLowerCase();

      const filtered = mapped.items.filter(
        (item) =>
          item.name.toLowerCase().includes(lowerQuery) ||
          item.description.toLowerCase().includes(lowerQuery) ||
          (item.brand && item.brand.toLowerCase().includes(lowerQuery))
      );

      const sorted = sort ? [...filtered].sort((a, b) => compareProducts(a, b, sort)) : filtered;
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
    }

    const skip = (safePage - 1) * safeLimit;
    const params = { limit: safeLimit, skip };
    if (sortConfig) {
      params.sortBy = sortConfig.sortBy;
      params.order = sortConfig.order;
    }

    let endpoint = '/products';
    if (trimmedCategory) {
      endpoint = `/products/category/${encodeURIComponent(trimmedCategory)}`;
    } else if (trimmedQuery) {
      endpoint = '/products/search';
      params.q = trimmedQuery;
    }

    const response = await httpClient.get(endpoint, { params, signal });
    const mapped = mapProductList(response.data);
    const totalPages = Math.max(1, Math.ceil(mapped.total / safeLimit));

    return {
      ...mapped,
      page: Math.min(safePage, totalPages),
      totalPages,
    };
  } catch (error) {
    throw normalizeHttpError(error);
  }
}

/**
 * Fetches a single product by ID. Validates that ID is a positive integer.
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
    if (!product) {
      throw {
        message: 'Product not found.',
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
export async function getFeaturedElectronics(categories = ['smartphones', 'laptops'], { limitPerCategory = 2, signal } = {}) {
  try {
    const requests = categories.map((cat) =>
      httpClient.get(`/products/category/${encodeURIComponent(cat)}`, {
        params: { limit: limitPerCategory },
        signal,
      })
    );
    const responses = await Promise.all(requests);
    const items = responses.flatMap((res) => mapProductList(res.data).items);
    return items;
  } catch (error) {
    throw normalizeHttpError(error);
  }
}
