import { startTransition, useCallback, useEffect, useState } from 'react';
import { getProducts, PRICE_MAX_LIMIT, PRICE_MIN_LIMIT } from '../services/productService';

/**
 * Fetches catalog products and dynamic facet counts with AbortController cancellation.
 */
export function useProducts({
  q = '',
  categories = [],
  brands = [],
  minPrice = PRICE_MIN_LIMIT,
  maxPrice = PRICE_MAX_LIMIT,
  minRating = 0,
  sort = 'popularity',
  page = 1,
  pageSize = 6,
}) {
  const [data, setData] = useState({
    items: [],
    total: 0,
    skip: 0,
    limit: pageSize,
    page: 1,
    totalPages: 1,
    facets: {
      categoryCounts: {},
      brandFacets: [],
      ratingFacets: [],
    },
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(true);
  const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
  const [error, setError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);

  const retry = useCallback(() => {
    setRetryToken((prev) => prev + 1);
  }, []);

  const categoriesKey = categories.join(',');
  const brandsKey = brands.join(',');

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    async function load() {
      if (!hasLoadedOnce) {
        setIsLoading(true);
      }
      setIsFetching(true);
      setError(null);
      try {
        const result = await getProducts({
          q,
          categories: categoriesKey ? categoriesKey.split(',') : [],
          brands: brandsKey ? brandsKey.split(',') : [],
          minPrice,
          maxPrice,
          minRating,
          sort,
          page,
          pageSize,
          signal: controller.signal,
        });
        if (isActive) {
          startTransition(() => {
            setData(result);
            setHasLoadedOnce(true);
          });
        }
      } catch (err) {
        if (isActive && !err?.isAborted) {
          setError(err);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
          setIsFetching(false);
        }
      }
    }

    load();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [q, categoriesKey, brandsKey, minPrice, maxPrice, minRating, sort, page, pageSize, retryToken, hasLoadedOnce]);

  return {
    ...data,
    isLoading,
    isFetching,
    error,
    retry,
  };
}
