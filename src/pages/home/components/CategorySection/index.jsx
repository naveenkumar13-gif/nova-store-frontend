import SectionHeading from '../../../../components/SectionHeading';
import CategoryCard from '../../../../components/CategoryCard';
import './CategorySection.css';

const HOME_CATEGORIES = [
  {
    label: 'Mobiles',
    image: '/assets/products/iphone-15.jpg',
    to: '/products?category=smartphones',
  },
  {
    label: 'Laptops',
    image: '/assets/products/macbook-air.jpg',
    to: '/products?category=laptops',
  },
  {
    label: 'Audio',
    image: '/assets/products/sony-headphones.jpg',
    to: '/products?category=audio',
  },
  {
    label: 'Wearables',
    image: '/assets/products/smartwatch-pro.jpg',
    to: '/products?category=wearables',
  },
  {
    label: 'Accessories',
    image: '/assets/products/accessories-kit.jpg',
    to: '/products?category=mobile-accessories',
  },
  {
    label: 'Home Tech',
    image: '/assets/products/home-tech-speaker.jpg',
    to: '/products?category=tablets',
  },
];

/**
 * Six-column "Shop by Category" section on the Home page.
 */
export default function CategorySection() {
  return (
    <section className="nova-category-section" aria-labelledby="categories-heading">
      <SectionHeading id="categories-heading" title="Shop by Category" viewAllTo="/products" />

      <div className="row row-cols-2 row-cols-sm-3 row-cols-lg-6 g-3">
        {HOME_CATEGORIES.map((category) => (
          <div className="col" key={category.label}>
            <CategoryCard
              label={category.label}
              image={category.image}
              to={category.to}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
