/**
 * Centralized electronics category configuration for NOVA STORE.
 * Restricts the storefront catalog to approved DummyJSON electronics categories.
 */

export const ELECTRONICS_CATEGORIES = [
  {
    slug: 'smartphones',
    label: 'Smartphones',
    description: 'Flagship handsets, 5G devices, and everyday mobile tech.',
  },
  {
    slug: 'laptops',
    label: 'Laptops',
    description: 'Ultrabooks, developer workstations, and portable power.',
  },
  {
    slug: 'tablets',
    label: 'Tablets',
    description: 'Slim displays for reading, sketching, and on-the-go productivity.',
  },
  {
    slug: 'mobile-accessories',
    label: 'Accessories',
    description: 'Headphones, earbuds, chargers, and essential mobile peripherals.',
  },
];

export const ALLOWED_CATEGORY_SLUGS = ELECTRONICS_CATEGORIES.map((cat) => cat.slug);

const CATEGORY_MAP = new Map(ELECTRONICS_CATEGORIES.map((cat) => [cat.slug, cat]));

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
