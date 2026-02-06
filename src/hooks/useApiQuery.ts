/**
 * Hook personalizado para consultas de API con manejo automático de loading state
 *
 * Proporciona una interfaz consistente para hacer consultas GET a APIs
 * con manejo automático de estados de carga, error y cache.
 *
 * @example
 * ```tsx
 * const { data, isLoading, error, refetch } = useApiQuery<Reserva[]>(
 *   `/api/tenant/${slug}/reservas`
 * );
 *
 * if (isLoading) return <LoadingSpinner size="md" />;
 * ```
 */

import { useState, useEffect, useCallback, useRef } from "react";

export interface UseApiQueryOptions {
  /**
   * Si la consulta se ejecuta automáticamente al montar
   * @default true
   */
  enabled?: boolean;
  /**
   * Si debe refetch al montar el componente
   * @default true
   */
  refetchOnMount?: boolean;
  /**
   * Tiempo de cache en milisegundos
   * @default 5 * 60 * 1000 (5 minutos)
   */
  cacheTime?: number;
  /**
   * Headers adicionales para la petición
   */
  headers?: Record<string, string>;
  /**
   * Método HTTP
   * @default "GET"
   */
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  /**
   * Body para métodos POST/PUT/PATCH
   */
  body?: unknown;
}

export interface UseApiQueryReturn<T> {
  /**
   * Datos de la respuesta
   */
  data: T | null;
  /**
   * Si la consulta está en curso
   */
  isLoading: boolean;
  /**
   * Error si ocurrió alguno
   */
  error: Error | null;
  /**
   * Función para refetch manual
   */
  refetch: () => Promise<void>;
  /**
   * Si los datos vienen del cache
   */
  isFromCache: boolean;
}

// Cache global para consultas
const queryCache = new Map<
  string,
  {
    data: unknown;
    timestamp: number;
  }
>();

export function useApiQuery<T = unknown>(
  url: string | null | undefined,
  options: UseApiQueryOptions = {}
): UseApiQueryReturn<T> {
  const {
    enabled = true,
    refetchOnMount = true,
    cacheTime = 5 * 60 * 1000, // 5 minutos por defecto
    headers = {},
    method = "GET",
    body,
  } = options;

  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [isFromCache, setIsFromCache] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Usar refs para almacenar los valores actuales y evitar dependencias en useCallback
  const headersRef = useRef(headers);
  const bodyRef = useRef(body);
  const urlRef = useRef(url);
  const methodRef = useRef(method);
  const cacheTimeRef = useRef(cacheTime);
  const enabledRef = useRef(enabled);
  const refetchOnMountRef = useRef(refetchOnMount);

  // Actualizar refs en cada render para tener los valores más recientes
  headersRef.current = headers;
  bodyRef.current = body;
  urlRef.current = url;
  methodRef.current = method;
  cacheTimeRef.current = cacheTime;
  enabledRef.current = enabled;
  refetchOnMountRef.current = refetchOnMount;

  const fetchData = useCallback(async () => {
    const currentUrl = urlRef.current;
    const currentCacheTime = cacheTimeRef.current;

    if (!currentUrl) {
      setData(null);
      setError(null);
      return;
    }

    // Verificar cache
    const cached = queryCache.get(currentUrl);
    if (cached && Date.now() - cached.timestamp < currentCacheTime) {
      setData(cached.data as T);
      setIsFromCache(true);
      setError(null);
      return;
    }

    // Cancelar request anterior si existe
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    abortControllerRef.current = new AbortController();
    setIsLoading(true);
    setError(null);
    setIsFromCache(false);

    try {
      const currentMethod = methodRef.current;
      const requestOptions: RequestInit = {
        method: currentMethod,
        headers: {
          "Content-Type": "application/json",
          ...headersRef.current,
        },
        signal: abortControllerRef.current.signal,
      };

      if (
        bodyRef.current &&
        (currentMethod === "POST" || currentMethod === "PUT" || currentMethod === "PATCH")
      ) {
        requestOptions.body = JSON.stringify(bodyRef.current);
      }

      const response = await fetch(currentUrl, requestOptions);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const responseData = await response.json();

      // Si la respuesta tiene estructura { success, data }
      const finalData = responseData.success !== undefined ? responseData.data : responseData;

      setData(finalData as T);

      // Guardar en cache
      queryCache.set(currentUrl, {
        data: finalData,
        timestamp: Date.now(),
      });
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return; // Request cancelado, ignorar
      }

      const errorMessage = err instanceof Error ? err.message : "Error al cargar datos";
      setError(new Error(errorMessage));
      setData(null);
    } finally {
      setIsLoading(false);
    }
  }, []); // Sin dependencias - usamos refs para acceder a valores actuales

  // Invalidar cache
  const invalidateCache = useCallback(() => {
    const currentUrl = urlRef.current;
    if (currentUrl) {
      queryCache.delete(currentUrl);
    }
  }, []);

  // Refetch forzando recarga
  const refetch = useCallback(async () => {
    invalidateCache();
    await fetchData();
  }, [invalidateCache, fetchData]);

  // Auto-fetch al montar o cuando cambia la URL
  // Usamos un efecto que solo depende de url para evitar cambios en el tamaño del array
  useEffect(() => {
    // Leer valores de refs para enabled y refetchOnMount para evitar dependencias
    if (enabledRef.current && refetchOnMountRef.current && urlRef.current) {
      fetchData();
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]); // Solo dependemos de url - los demás valores se leen de refs

  return {
    data,
    isLoading,
    error,
    refetch,
    isFromCache,
  };
}
