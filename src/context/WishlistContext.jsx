import { useCallback, useMemo, useState } from 'react';
import { WishlistContext } from './wishlistContextInstance';

export function WishlistProvider({ children }) {
  const [wishlistIds, setWishlistIds] = useState([]);

  const toggleWishlist = useCallback((productId) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }, []);

  const isWishlisted = useCallback(
    (productId) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const value = useMemo(
    () => ({
      wishlistIds,
      toggleWishlist,
      isWishlisted,
    }),
    [wishlistIds, toggleWishlist, isWishlisted]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
