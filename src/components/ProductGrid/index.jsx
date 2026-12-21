import ProductCard from '../ProductCard';

/**
 * Responsive Bootstrap grid rendering a list of normalized products.
 */
export default function ProductGrid({ products }) {
  return (
    <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-3">
      {products.map((product) => (
        <div className="col" key={product.id}>
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}
