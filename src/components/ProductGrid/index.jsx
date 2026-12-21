import ProductCard from '../ProductCard';

/**
 * Responsive Bootstrap grid rendering a list of normalized products.
 */
export default function ProductGrid({
  products,
  columnsClass = 'row-cols-1 row-cols-sm-2 row-cols-lg-4',
  showAddToCart = false,
}) {
  return (
    <div className={`row ${columnsClass} g-3`}>
      {products.map((product) => (
        <div className="col" key={product.id}>
          <ProductCard product={product} showAddToCart={showAddToCart} />
        </div>
      ))}
    </div>
  );
}
