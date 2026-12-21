/**
 * Curated electronics categories and featured selection configuration for the Home page.
 */

export const CURATED_CATEGORIES = [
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
    description: 'Chargers, audio gear, cases, and essential desk peripherals.',
  },
];

export const FEATURED_ELECTRONICS_CONFIG = {
  categories: ['smartphones', 'laptops', 'tablets', 'mobile-accessories'],
  limitPerCategory: 1,
};
