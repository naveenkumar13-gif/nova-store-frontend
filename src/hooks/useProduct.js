import { useCallback, useEffect, useState } from 'react';
import { getProductById } from '../services/productService';

/**
 * Fetches a single product by ID with AbortController cancellation.
 */
export function useProduct(id) {
  const [product, setProduct] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);

  const retry = useCallback(() => {
    setRetryToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    async function load() {
      setIsLoading(true);
      setError(null);
      setProduct(null);

      try {
        const item = await getProductById(id, { signal: controller.signal });
        if (isActive) {
          setProduct(item);
        }
      } catch (err) {
        if (isActive && !err?.isAborted) {
          setError(err);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    load();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [id, retryToken]);

  return {
    product,
    isLoading,
    error,
    retry,
  };
}
