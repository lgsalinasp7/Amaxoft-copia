import { useState, useEffect } from "react";
import { CiiuSection, CiiuCode, TaxObligation } from "../types";

export function useTaxData() {
  const [ciiuSections, setCiiuSections] = useState<CiiuSection[]>([]);
  const [ciiuCodes, setCiiuCodes] = useState<CiiuCode[]>([]);
  const [taxObligations, setTaxObligations] = useState<TaxObligation[]>([]);
  const [loadingCiiuSections, setLoadingCiiuSections] = useState(false);
  const [loadingCiiuCodes, setLoadingCiiuCodes] = useState(false);
  const [loadingTaxObligations, setLoadingTaxObligations] = useState(false);

  // Cargar secciones CIIU al montar el componente
  useEffect(() => {
    const loadCiiuSections = async () => {
      setLoadingCiiuSections(true);
      try {
        const response = await fetch("/api/ciiu/sections");
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            setCiiuSections(result.data);
          }
        }
      } catch (error) {
        console.error("Error loading CIIU sections:", error);
      } finally {
        setLoadingCiiuSections(false);
      }
    };
    loadCiiuSections();
  }, []);

  // Cargar TODOS los códigos CIIU al montar el componente
  useEffect(() => {
    const loadCiiuCodes = async () => {
      setLoadingCiiuCodes(true);
      try {
        const response = await fetch(`/api/ciiu/codes`);
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            setCiiuCodes(result.data);
          }
        }
      } catch (error) {
        console.error("Error loading CIIU codes:", error);
      } finally {
        setLoadingCiiuCodes(false);
      }
    };
    loadCiiuCodes();
  }, []);

  // Cargar obligaciones tributarias al montar el componente
  useEffect(() => {
    const loadTaxObligations = async () => {
      setLoadingTaxObligations(true);
      try {
        const response = await fetch("/api/tax-obligations");
        if (response.ok) {
          const result = await response.json();
          if (result.success) {
            setTaxObligations(result.data);
          }
        }
      } catch (error) {
        console.error("Error loading tax obligations:", error);
      } finally {
        setLoadingTaxObligations(false);
      }
    };
    loadTaxObligations();
  }, []);

  return {
    ciiuSections,
    ciiuCodes,
    taxObligations,
    loadingCiiuSections,
    loadingCiiuCodes,
    loadingTaxObligations,
  };
}
