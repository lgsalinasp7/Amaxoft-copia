/**
 * Hook para Persistencia de Formularios
 *
 * Guarda automáticamente el estado de formularios en localStorage
 * y lo restaura al montar el componente. Útil para evitar pérdida
 * de datos cuando el usuario navega accidentalmente.
 *
 * @example
 * ```tsx
 * const { data, setData, clearData, isRestored } = useFormPersistence({
 *   key: 'registration-form',
 *   initialData: { name: '', email: '' }
 * });
 *
 * // data contiene los valores persistidos
 * // setData actualiza y persiste
 * // clearData limpia la persistencia
 * ```
 */

import { useState, useEffect, useCallback, useRef } from "react";

interface UseFormPersistenceOptions<T> {
  /** Clave única para identificar el formulario en localStorage */
  key: string;
  /** Datos iniciales del formulario */
  initialData: T;
  /** Tiempo de debounce para guardar (default: 500ms) */
  debounceMs?: number;
  /** Si debe persistir automáticamente (default: true) */
  autoSave?: boolean;
  /** Tiempo de expiración en minutos (default: 60) */
  expirationMinutes?: number;
}

interface UseFormPersistenceReturn<T> {
  /** Datos actuales del formulario */
  data: T;
  /** Función para actualizar datos */
  setData: (data: T | ((prev: T) => T)) => void;
  /** Función para limpiar datos persistidos */
  clearData: () => void;
  /** Indica si los datos fueron restaurados de localStorage */
  isRestored: boolean;
  /** Guarda manualmente los datos */
  saveNow: () => void;
}

interface PersistedData<T> {
  data: T;
  timestamp: number;
}

const STORAGE_PREFIX = "form_persistence_";

export function useFormPersistence<T extends Record<string, unknown>>(
  options: UseFormPersistenceOptions<T>
): UseFormPersistenceReturn<T> {
  const {
    key,
    initialData,
    debounceMs = 500,
    autoSave = true,
    expirationMinutes = 60,
  } = options;

  const storageKey = `${STORAGE_PREFIX}${key}`;
  const [data, setDataState] = useState<T>(initialData);
  const [isRestored, setIsRestored] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isInitializedRef = useRef(false);

  // Restaurar datos de localStorage al montar
  useEffect(() => {
    if (isInitializedRef.current) return;
    isInitializedRef.current = true;

    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed: PersistedData<T> = JSON.parse(stored);
        const now = Date.now();
        const expirationMs = expirationMinutes * 60 * 1000;

        // Verificar si los datos han expirado
        if (now - parsed.timestamp < expirationMs) {
          setDataState(parsed.data);
          setIsRestored(true);
        } else {
          // Datos expirados, limpiar
          localStorage.removeItem(storageKey);
        }
      }
    } catch {
      // Error al parsear, limpiar datos corruptos
      localStorage.removeItem(storageKey);
    }
  }, [storageKey, expirationMinutes]);

  // Función para guardar en localStorage
  const saveToStorage = useCallback(
    (dataToSave: T) => {
      try {
        const persistedData: PersistedData<T> = {
          data: dataToSave,
          timestamp: Date.now(),
        };
        localStorage.setItem(storageKey, JSON.stringify(persistedData));
      } catch {
        // Silently fail if localStorage is full or unavailable
      }
    },
    [storageKey]
  );

  // Guardar inmediatamente
  const saveNow = useCallback(() => {
    saveToStorage(data);
  }, [data, saveToStorage]);

  // Función para actualizar datos con debounce
  const setData = useCallback(
    (newData: T | ((prev: T) => T)) => {
      setDataState((prev) => {
        const updated = typeof newData === "function" ? (newData as (prev: T) => T)(prev) : newData;

        if (autoSave) {
          // Cancelar timeout anterior
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
          }

          // Guardar con debounce
          timeoutRef.current = setTimeout(() => {
            saveToStorage(updated);
          }, debounceMs);
        }

        return updated;
      });
    },
    [autoSave, debounceMs, saveToStorage]
  );

  // Función para limpiar datos persistidos
  const clearData = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Silently fail
    }
    setDataState(initialData);
    setIsRestored(false);
  }, [storageKey, initialData]);

  // Cleanup al desmontar
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    data,
    setData,
    clearData,
    isRestored,
    saveNow,
  };
}

/**
 * Utilidad para limpiar todos los formularios persistidos
 */
export function clearAllPersistedForms(): void {
  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => localStorage.removeItem(key));
  } catch {
    // Silently fail
  }
}

export default useFormPersistence;

