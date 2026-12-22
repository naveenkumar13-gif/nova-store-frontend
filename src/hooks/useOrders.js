import { useCallback, useEffect, useState } from 'react';
import {
  fetchOrderById,
  fetchOrderHistory,
} from '../services/checkoutService';
import { useAuth } from './useAuth';

export function useOrders() {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      return undefined;
    }

    let active = true;
    fetchOrderHistory()
      .then((orders) => {
        if (active) {
          setData(Array.isArray(orders) ? orders : []);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, reloadTick]);

  return {
    data: isAuthenticated ? data : [],
    isLoading: isAuthenticated ? isLoading : false,
    error,
    refetch,
  };
}

export function useOrder(orderId) {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const refetch = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !orderId) {
      return undefined;
    }

    let active = true;
    fetchOrderById(orderId)
      .then((order) => {
        if (active) {
          setData(order ?? null);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isAuthenticated, orderId, reloadTick]);

  return {
    data: isAuthenticated && orderId ? data : null,
    isLoading: isAuthenticated && orderId ? isLoading : false,
    error,
    refetch,
  };
}
