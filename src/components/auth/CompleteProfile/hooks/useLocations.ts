import { useState, useEffect } from "react";
import { UseFormReturn } from "react-hook-form";
import { Country, State, City } from "../types";

export function useLocations(form: UseFormReturn<any>) {
  const [countries, setCountries] = useState<Country[]>([]);
  const [states, setStates] = useState<State[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [loadingCountries, setLoadingCountries] = useState(false);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  // Cargar países al montar el componente
  useEffect(() => {
    const loadCountries = async () => {
      setLoadingCountries(true);
      try {
        const response = await fetch("/api/locations/countries");
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            setCountries(result.data);
          }
        }
      } catch (error) {
        console.error("Error loading countries:", error);
      } finally {
        setLoadingCountries(false);
      }
    };
    loadCountries();
  }, []);

  // Cargar estados cuando cambia el país seleccionado
  const countryId = form.watch("countryId");
  useEffect(() => {
    if (countryId) {
      const loadStates = async () => {
        setLoadingStates(true);
        setStates([]);
        setCities([]);
        form.setValue("stateId", undefined);
        form.setValue("cityId", undefined);
        try {
          const response = await fetch(`/api/locations/states?countryId=${countryId}`);
          if (response.ok) {
            const result = await response.json();
            if (result.success) {
              setStates(result.data);
            }
          }
        } catch (error) {
          console.error("Error loading states:", error);
        } finally {
          setLoadingStates(false);
        }
      };
      loadStates();
    } else {
      setStates([]);
      setCities([]);
    }
  }, [countryId, form]);

  // Cargar ciudades cuando cambia el estado seleccionado
  const stateId = form.watch("stateId");
  useEffect(() => {
    if (stateId) {
      const loadCities = async () => {
        setLoadingCities(true);
        setCities([]);
        form.setValue("cityId", undefined);
        try {
          const response = await fetch(`/api/locations/cities?stateId=${stateId}`);
          if (response.ok) {
            const result = await response.json();
            if (result.success) {
              setCities(result.data);
            }
          }
        } catch (error) {
          console.error("Error loading cities:", error);
        } finally {
          setLoadingCities(false);
        }
      };
      loadCities();
    } else {
      setCities([]);
    }
  }, [stateId, form]);

  return {
    countries,
    states,
    cities,
    loadingCountries,
    loadingStates,
    loadingCities,
  };
}
