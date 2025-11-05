import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  MembershipPlan, 
  ContractPlan, 
  Product, 
  QuotationModalState,
  ClientData,
  QuotationPricing
} from '@/types/membership';
import { calculateQuotationPricing } from '@/constants/membership';
import { useAuth } from '@/hooks/useAuth';
import { hybridStorageService } from '@/services/hybridStorageService';

import { ServiceItem } from '@/types/membership';

interface QuotationStore extends QuotationModalState {
  // Actions
  openModal: (membership: MembershipPlan) => void;
  closeModal: () => void;
  setActiveTab: (tab: QuotationModalState['activeTab']) => void;
  setSelectedMembership: (membership: MembershipPlan) => void;
  setSelectedContractPlan: (plan: ContractPlan | null) => void;
  setSelectedProducts: (products: Product[]) => void;
  toggleProduct: (product: Product) => void;
  setSelectedServices: (services: ServiceItem[]) => void;
  toggleService: (service: ServiceItem) => void;
  setAuthenticated: (isAuth: boolean) => void;
  setClientData: (client: ClientData | null) => void;
  resetQuotation: () => void;
  
  // Hybrid Storage Actions
  saveCurrentMembershipData: () => void;
  loadMembershipData: (membershipId: string) => void;
  clearMembershipData: (membershipId: string) => void;
  switchMembership: (membership: MembershipPlan) => void;
  selectNewMembership: (membership: MembershipPlan) => void;
  
  // Computed values
  getPricing: () => QuotationPricing;
  canProceedToNext: () => boolean;
  getTotalSelectedProducts: () => number;
  getTotalSelectedServices: () => number;
}

const initialState: QuotationModalState = {
  isOpen: false,
  activeTab: 'membership',
  selectedMembership: null,
  selectedContractPlan: null,
  selectedProducts: [],
  selectedServices: [],
  isAuthenticated: false,
  clientData: null
};

export const useQuotationStore = create<QuotationStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      // Actions
      openModal: (membership: MembershipPlan) => {
        set({
          isOpen: true,
          activeTab: 'membership', // Siempre empezar en la primera pestaña
          selectedMembership: membership,
          selectedContractPlan: null,
          selectedProducts: [],
          selectedServices: [],
          isAuthenticated: false,
          clientData: null
        });
      },

      closeModal: () => {
        set(initialState);
      },

      setActiveTab: (tab: QuotationModalState['activeTab']) => {
        set({ activeTab: tab });
      },

      setSelectedMembership: (membership: MembershipPlan) => {
        set({ selectedMembership: membership });
      },

      setSelectedContractPlan: (plan: ContractPlan | null) => {
        set({ selectedContractPlan: plan });
      },

      setSelectedProducts: (products: Product[]) => {
        set({ selectedProducts: products });
      },

      toggleProduct: (product: Product) => {
        const { selectedProducts } = get();
        const isSelected = selectedProducts.some(p => p.id === product.id);
        
        if (isSelected) {
          set({
            selectedProducts: selectedProducts.filter(p => p.id !== product.id)
          });
        } else {
          set({
            selectedProducts: [...selectedProducts, product]
          });
        }
      },

      setSelectedServices: (services: ServiceItem[]) => {
        set({ selectedServices: services });
      },

      toggleService: (service: ServiceItem) => {
        const { selectedServices } = get();
        const isSelected = selectedServices.some(s => s.id === service.id);
        
        if (isSelected) {
          set({
            selectedServices: selectedServices.filter(s => s.id !== service.id)
          });
        } else {
          set({
            selectedServices: [...selectedServices, service]
          });
        }
      },

      setAuthenticated: (isAuth: boolean) => {
        set({ isAuthenticated: isAuth });
      },

      setClientData: (client: ClientData | null) => {
        set({ clientData: client });
      },

      resetQuotation: () => {
        // Limpiar el estado del store
        set(initialState);
        // Limpiar el almacenamiento híbrido
        if (typeof window !== 'undefined') {
          // Limpiar todos los datos de cotización del LocalStorage
          Object.keys(localStorage).forEach(key => {
            if (key.startsWith('quotation_membership_')) {
              localStorage.removeItem(key);
            }
          });
        }
      },

      // Computed values
      getPricing: () => {
        const { selectedMembership, selectedContractPlan, selectedProducts, selectedServices } = get();
        
        if (!selectedMembership) {
          return {
            subtotal: 0,
            membershipDiscount: 0,
            contractDiscount: 0,
            totalDiscount: 0,
            finalTotal: 0,
            taxes: 0,
            subtotalWithTaxes: 0,
            grandTotal: 0
          };
        }

        return calculateQuotationPricing(
          selectedProducts,
          selectedMembership,
          selectedContractPlan,
          selectedServices
        );
      },

      canProceedToNext: () => {
        const { activeTab, selectedMembership, selectedContractPlan, selectedProducts, isAuthenticated } = get();
        
        // Permitir navegación libre entre pestañas
        // Solo validar al intentar generar cotización
        switch (activeTab) {
          case 'membership':
            return !!selectedMembership;
          case 'contract':
            return !!selectedContractPlan;
          case 'products':
            return selectedProducts.length > 0;
          case 'quotation':
            return isAuthenticated && !!selectedMembership && !!selectedContractPlan && selectedProducts.length > 0;
          default:
            return false;
        }
      },

      getTotalSelectedProducts: () => {
        const { selectedProducts } = get();
        return selectedProducts.length;
      },

      // Hybrid Storage Actions
      saveCurrentMembershipData: () => {
        const state = get();
        if (state.selectedMembership) {
          hybridStorageService.saveMembershipData(state.selectedMembership.id, {
            selectedProducts: state.selectedProducts,
            selectedContractPlan: state.selectedContractPlan,
            clientData: state.clientData
          });
        }
      },

      loadMembershipData: (membershipId: string) => {
        const savedData = hybridStorageService.getMembershipData(membershipId);
        if (savedData) {
          set({
            selectedProducts: savedData.selectedProducts,
            selectedContractPlan: savedData.selectedContractPlan,
            clientData: savedData.clientData
          });
        }
      },

      clearMembershipData: (membershipId: string) => {
        hybridStorageService.clearMembershipData(membershipId);
      },

      switchMembership: (membership: MembershipPlan) => {
        const state = get();
        
        // Guardar datos de la membresía actual antes de cambiar
        if (state.selectedMembership) {
          state.saveCurrentMembershipData();
        }

        // Cambiar a la nueva membresía y resetear a la primera pestaña
        set({ 
          selectedMembership: membership,
          activeTab: 'membership'
        });

        // Cargar datos guardados de la nueva membresía
        state.loadMembershipData(membership.id);
      },

      selectNewMembership: (membership: MembershipPlan) => {
        // Limpiar todos los datos antes de seleccionar nueva membresía
        set({
          selectedMembership: membership,
          selectedContractPlan: null,
          selectedProducts: [],
          selectedServices: [],
          activeTab: 'membership'
        });
        
        // Limpiar el almacenamiento híbrido
        if (typeof window !== 'undefined') {
          Object.keys(localStorage).forEach(key => {
            if (key.startsWith('quotation_membership_')) {
              localStorage.removeItem(key);
            }
          });
        }
      },

      getTotalSelectedServices: () => {
        const { selectedServices } = get();
        return selectedServices.length;
      }
    }),
    {
      name: 'quotation-store',
      partialize: (state) => ({
        // Solo persistir datos del cliente, no el estado del modal
        clientData: state.clientData,
        isAuthenticated: state.isAuthenticated
      }),
      skipHydration: true
    }
  )
);
