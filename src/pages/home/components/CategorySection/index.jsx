import SectionHeading from '../../../../components/SectionHeading';
import CategoryCard from '../../../../components/CategoryCard';
import iphoneImg from '../../../../assets/products/iphone-15.jpg';
import macbookImg from '../../../../assets/products/macbook-air.jpg';
import headphonesImg from '../../../../assets/products/sony-headphones.jpg';
import smartwatchImg from '../../../../assets/products/smartwatch-pro.jpg';
import accessoriesImg from '../../../../assets/products/accessories-kit.jpg';
import homeTechImg from '../../../../assets/products/home-tech-speaker.jpg';
import './CategorySection.css';

const HOME_CATEGORIES = [
  {
    label: 'Mobiles',
    image: iphoneImg,
    to: '/products?category=smartphones',
  },
  {
    label: 'Laptops',
    image: macbookImg,
    to: '/products?category=laptops',
  },
  {
    label: 'Audio',
    image: headphonesImg,
    to: '/products?category=audio',
  },
  {
    label: 'Wearables',
    image: smartwatchImg,
    to: '/products?category=wearables',
  },
  {
    label: 'Accessories',
    image: accessoriesImg,
    to: '/products?category=mobile-accessories',
  },
  {
    label: 'Home Tech',
    image: homeTechImg,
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
