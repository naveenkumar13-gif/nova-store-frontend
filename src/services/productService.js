import { httpClient, normalizeHttpError } from './httpClient';
import { mapProduct, mapProductList } from '../utils/productMapper';
import {
  ALLOWED_CATEGORY_SLUGS,
  DUMMYJSON_ELECTRONICS_SLUGS,
  ELECTRONICS_CATEGORIES,
  getCategoryLabel,
  isAllowedElectronicsCategory,
} from '../config/categories';
import iphoneImg from '../assets/products/iphone-15.jpg';
import iphoneSideImg from '../assets/products/iphone-15-side.svg';
import iphoneEdgeImg from '../assets/products/iphone-15-edge.svg';
import iphoneCameraImg from '../assets/products/iphone-15-camera.svg';
import samsungS24Img from '../assets/products/samsung-s24.svg';
import oneplus12Img from '../assets/products/oneplus-12.svg';
import xiaomi14Img from '../assets/products/xiaomi-14.jpg';
import realmeGt6Img from '../assets/products/realme-gt-6.jpg';
import nothingPhone2Img from '../assets/products/nothing-phone-2.svg';
import macbookImg from '../assets/products/macbook-air.jpg';
import headphonesImg from '../assets/products/sony-headphones.jpg';
import smartwatchImg from '../assets/products/smartwatch-pro.jpg';
import accessoriesImg from '../assets/products/accessories-kit.jpg';
import homeTechImg from '../assets/products/home-tech-speaker.jpg';

const DEFAULT_PAGE_SIZE = 6;
const USD_TO_INR_RATE = 83;
export const PRICE_MIN_LIMIT = 5000;
export const PRICE_MAX_LIMIT = 100000;

/**
 * Curated reference products for items missing from DummyJSON.
 * Clearly tagged with source: 'mock' and currency: 'INR'.
 */
const CURATED_CATALOG_PRODUCTS = [
  {
    id: 9001,
    name: 'iPhone 15',
    description:
      'The iPhone 15 brings a stunning design, powerful A16 Bionic chip and an advanced 48 MP camera system. It delivers an exceptional performance, all-day battery life and a seamless iOS experience.',
    category: 'smartphones',
    brand: 'Apple',
    price: 79900,
    originalPrice: 89900,
    discountPercent: 11,
    currency: 'INR',
    rating: 4.8,
    reviewCount: 1245,
    reviewCountLabel: '1.2k',
    popularity: 99,
    stock: 18,
    thumbnail: iphoneImg,
    images: [iphoneImg, iphoneSideImg, iphoneEdgeImg, iphoneCameraImg],
    highlights: [
      '6.1-inch Super Retina XDR display',
      'A16 Bionic chip for powerful performance',
      '48 MP dual camera system',
      'All-day battery life',
      'iOS with the latest features',
    ],
    colors: [
      { name: 'Blue', hex: '#bfd4ff', image: iphoneImg },
      { name: 'Black', hex: '#111827' },
      { name: 'Pink', hex: '#fce7f3' },
      { name: 'Silver', hex: '#f3f4f6' },
      { name: 'Lavender', hex: '#dfe4f2' },
    ],
    variants: [
      { storage: '128 GB', price: 79900, originalPrice: 89900, discountPercent: 11, stock: 18 },
      { storage: '256 GB', price: 89900, originalPrice: 99900, discountPercent: 10, stock: 12 },
      { storage: '512 GB', price: 109900, originalPrice: 119900, discountPercent: 8, stock: 7 },
    ],
    specifications: [
      { label: 'Display', value: '6.1-inch Super Retina XDR OLED' },
      { label: 'Processor', value: 'Apple A16 Bionic (6-core CPU)' },
      { label: 'Rear Camera', value: '48 MP Main + 12 MP Ultra Wide' },
      { label: 'Connector', value: 'USB-C' },
      { label: 'Operating System', value: 'iOS' },
    ],
    reviews: [
      {
        id: 'rev-1',
        author: 'Aarav M.',
        rating: 5,
        comment: 'Crisp display, great 48 MP camera quality, and reliable all-day battery.',
        date: '2026-10-14',
      },
      {
        id: 'rev-2',
        author: 'Priya S.',
        rating: 5,
        comment: 'USB-C makes charging so convenient and performance is super smooth.',
        date: '2026-11-02',
      },
    ],
    source: 'mock',
  },
  {
    id: 9005,
    name: 'Samsung Galaxy S24',
    description:
      '6.2-inch Dynamic AMOLED 2X 120Hz display, Galaxy AI features, and pro-grade triple camera.',
    category: 'smartphones',
    brand: 'Samsung',
    price: 74999,
    currency: 'INR',
    rating: 4.7,
    reviewCount: 932,
    reviewCountLabel: '932',
    popularity: 96,
    stock: 22,
    thumbnail: samsungS24Img,
    images: [samsungS24Img],
    source: 'mock',
  },
  {
    id: 9006,
    name: 'OnePlus 12',
    description:
      'Snapdragon 8 Gen 3 flagship with 120Hz ProXDR display, 50MP Hasselblad camera, and 100W charging.',
    category: 'smartphones',
    brand: 'OnePlus',
    price: 64999,
    currency: 'INR',
    rating: 4.6,
    reviewCount: 821,
    reviewCountLabel: '821',
    popularity: 94,
    stock: 15,
    thumbnail: oneplus12Img,
    images: [oneplus12Img],
    source: 'mock',
  },
  {
    id: 9007,
    name: 'Xiaomi 14',
    description:
      'Compact Leica Summilux camera flagship powered by Snapdragon 8 Gen 3 and 1.5K LTPO AMOLED.',
    category: 'smartphones',
    brand: 'Xiaomi',
    price: 49999,
    currency: 'INR',
    rating: 4.5,
    reviewCount: 610,
    reviewCountLabel: '610',
    popularity: 91,
    stock: 20,
    thumbnail: xiaomi14Img,
    images: [xiaomi14Img],
    source: 'mock',
  },
  {
    id: 9008,
    name: 'Realme GT 6',
    description:
      '6000-nit ultra-bright flagship AMOLED display, Snapdragon 8s Gen 3, and 120W SuperVOOC charge.',
    category: 'smartphones',
    brand: 'Realme',
    price: 39999,
    currency: 'INR',
    rating: 4.4,
    reviewCount: 497,
    reviewCountLabel: '497',
    popularity: 88,
    stock: 24,
    thumbnail: realmeGt6Img,
    images: [realmeGt6Img],
    source: 'mock',
  },
  {
    id: 9009,
    name: 'Nothing Phone (2)',
    description:
      'Iconic Glyph Interface, Nothing OS, dual 50MP cameras, and LTPO OLED display.',
    category: 'smartphones',
    brand: 'Nothing',
    price: 44999,
    currency: 'INR',
    rating: 4.5,
    reviewCount: 588,
    reviewCountLabel: '588',
    popularity: 90,
    stock: 16,
    thumbnail: nothingPhone2Img,
    images: [nothingPhone2Img],
    source: 'mock',
  },
  {
    id: 9002,
    name: 'MacBook Air M2',
    description:
      '13.6-inch Liquid Retina display, Apple M2 chip, fanless aluminum design, and all-day battery life.',
    category: 'laptops',
    brand: 'Apple',
    price: 99900,
    originalPrice: 114900,
    discountPercent: 13,
    currency: 'INR',
    rating: 4.7,
    reviewCount: 856,
    reviewCountLabel: '856',
    popularity: 97,
    stock: 12,
    thumbnail: macbookImg,
    images: [macbookImg],
    highlights: [
      '13.6-inch Liquid Retina display',
      'Apple M2 8-core CPU and 8-core GPU',
      'Silent fanless aluminum unibody',
      'Up to 18 hours of battery life',
    ],
    colors: [
      { name: 'Silver', hex: '#e2e8f0' },
      { name: 'Space Grey', hex: '#475569' },
      { name: 'Midnight', hex: '#0f172a' },
    ],
    variants: [
      { storage: '256 GB', price: 99900, originalPrice: 114900, discountPercent: 13, stock: 12 },
      { storage: '512 GB', price: 119900, originalPrice: 134900, discountPercent: 11, stock: 6 },
    ],
    specifications: [
      { label: 'Display', value: '13.6-inch Liquid Retina (2560 x 1664)' },
      { label: 'Chip', value: 'Apple M2' },
      { label: 'Memory', value: '8 GB Unified Memory' },
      { label: 'Weight', value: '1.24 kg' },
    ],
    reviews: [],
    source: 'mock',
  },
  {
    id: 9003,
    name: 'Sony Headphones',
    description:
      'Wireless noise-cancelling over-ear headphones with 30-hour battery life and multipoint Bluetooth.',
    category: 'audio',
    brand: 'Sony',
    price: 8990,
    currency: 'INR',
    rating: 4.6,
    reviewCount: 2100,
    reviewCountLabel: '2.1k',
    popularity: 95,
    stock: 25,
    thumbnail: headphonesImg,
    images: [headphonesImg],
    source: 'mock',
  },
  {
    id: 9004,
    name: 'Smart Watch Pro',
    description:
      'AMOLED fitness and health smartwatch with heart-rate tracking, GPS, and 7-day battery life.',
    category: 'wearables',
    brand: 'Samsung',
    price: 4999,
    currency: 'INR',
    rating: 4.5,
    reviewCount: 943,
    reviewCountLabel: '943',
    popularity: 92,
    stock: 30,
    thumbnail: smartwatchImg,
    images: [smartwatchImg],
    source: 'mock',
  },
  {
    id: 9010,
    name: 'NOVA USB-C Fast Charge Kit',
    description:
      'Braided USB-C cables, 65W GaN power adapter, and brushed aluminum USB-C flash drive.',
    category: 'mobile-accessories',
    brand: 'Apple',
    price: 5499,
    currency: 'INR',
    rating: 4.4,
    reviewCount: 412,
    reviewCountLabel: '412',
    popularity: 84,
    stock: 40,
    thumbnail: accessoriesImg,
    images: [accessoriesImg],
    source: 'mock',
  },
  {
    id: 9011,
    name: 'NOVA Smart Home Speaker',
    description:
      'Compact 360-degree room-filling smart speaker with far-field voice control and crisp bass.',
    category: 'audio',
    brand: 'Sony',
    price: 6999,
    currency: 'INR',
    rating: 4.3,
    reviewCount: 318,
    reviewCountLabel: '318',
    popularity: 82,
    stock: 28,
    thumbnail: homeTechImg,
    images: [homeTechImg],
    source: 'mock',
  },
];

const CURATED_FEATURED_IDS = [9001, 9002, 9003, 9004];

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

  const reviewCount = item.reviews?.length || item.reviewCount || 0;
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
      cmp = a.price - b.price;
      break;
    case 'price-desc':
      cmp = b.price - a.price;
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

  const curatedNames = new Set(CURATED_CATALOG_PRODUCTS.map((item) => item.name.toLowerCase()));
  const dedupedApiItems = apiItems.filter((item) => !curatedNames.has(item.name.toLowerCase()));

  return [...CURATED_CATALOG_PRODUCTS, ...dedupedApiItems];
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
 * Fetches a single product by ID, supporting both curated reference items and DummyJSON.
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

  const curatedMatch = CURATED_CATALOG_PRODUCTS.find((item) => item.id === numericId);
  if (curatedMatch) {
    return curatedMatch;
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
    return normalizeApiItemToInr(product);
  } catch (error) {
    if (error?.code === 'INVALID_ID' || error?.code === 'NOT_FOUND') {
      throw error;
    }
    throw normalizeHttpError(error);
  }
}

/**
 * Returns the 4 curated featured products matching the NOVA STORE reference homepage.
 */
export async function getFeaturedElectronics() {
  return CURATED_CATALOG_PRODUCTS.filter((item) => CURATED_FEATURED_IDS.includes(item.id));
}

export { ALLOWED_CATEGORY_SLUGS };
