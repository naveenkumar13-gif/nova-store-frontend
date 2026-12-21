import { useCallback, useEffect, useState } from 'react';
import { getCategories, getProducts } from '../services/productService';

/**
 * Fetches catalog products and category list with AbortController cancellation.
 */
export function useProducts({ q = '', category = '', sort = '', page = 1, pageSize = 12 }) {
  const [data, setData] = useState({
    items: [],
    total: 0,
    skip: 0,
    limit: pageSize,
    page: 1,
    totalPages: 1,
  });
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);

  const retry = useCallback(() => {
    setRetryToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    getCategories({ signal: controller.signal })
      .then((list) => {
        setCategories(list);
      })
      .catch((err) => {
        if (!err?.isAborted) {
          setCategories([]);
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const result = await getProducts({
          q,
          category,
          sort,
          page,
          pageSize,
          signal: controller.signal,
        });
        if (isActive) {
          setData(result);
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
  }, [q, category, sort, page, pageSize, retryToken]);

  return {
    ...data,
    categories,
    isLoading,
    error,
    retry,
  };
}
