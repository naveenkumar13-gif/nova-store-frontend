/**
 * Centralized electronics category configuration for NOVA STORE.
 */

export const ELECTRONICS_CATEGORIES = [
  {
    slug: 'smartphones',
    label: 'Mobiles',
    description: 'Flagship handsets, 5G devices, and everyday mobile tech.',
  },
  {
    slug: 'laptops',
    label: 'Laptops',
    description: 'Ultrabooks, developer workstations, and portable power.',
  },
  {
    slug: 'audio',
    label: 'Audio',
    description: 'Wireless headphones, earbuds, and studio sound gear.',
  },
  {
    slug: 'wearables',
    label: 'Wearables',
    description: 'Smartwatches, fitness trackers, and connected bands.',
  },
  {
    slug: 'mobile-accessories',
    label: 'Accessories',
    description: 'Chargers, cables, adapters, and essential peripherals.',
  },
];

export const DUMMYJSON_ELECTRONICS_SLUGS = [
  'smartphones',
  'laptops',
  'tablets',
  'mobile-accessories',
];

export const ALLOWED_CATEGORY_SLUGS = [
  ...ELECTRONICS_CATEGORIES.map((cat) => cat.slug),
  'tablets',
];

const CATEGORY_MAP = new Map([
  ...ELECTRONICS_CATEGORIES.map((cat) => [cat.slug, cat]),
  [
    'tablets',
    {
      slug: 'tablets',
      label: 'Tablets',
      description: 'Slim displays for reading, sketching, and on-the-go productivity.',
    },
  ],
]);

/**
 * Returns true if the given category slug is in the allowed electronics list.
 */
export function isAllowedElectronicsCategory(slug) {
  if (typeof slug !== 'string') {
    return false;
  }
  return CATEGORY_MAP.has(slug.trim().toLowerCase());
}

/**
 * Returns the customer-friendly label for an electronics category slug.
 */
export function getCategoryLabel(slug) {
  if (typeof slug !== 'string') {
    return 'Electronics';
  }
  const normalized = slug.trim().toLowerCase();
  const match = CATEGORY_MAP.get(normalized);
  if (match) {
    return match.label;
  }
  return normalized.replace(/-/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase());
}
