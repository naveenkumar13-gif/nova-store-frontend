import { ALLOWED_CATEGORY_SLUGS, ELECTRONICS_CATEGORIES } from './categories';

/**
 * Curated electronics categories and featured selection configuration for the Home page.
 */
export const CURATED_CATEGORIES = ELECTRONICS_CATEGORIES;

export const FEATURED_ELECTRONICS_CONFIG = {
  categories: ALLOWED_CATEGORY_SLUGS,
  limitPerCategory: 1,
};
