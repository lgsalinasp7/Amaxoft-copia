"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Check, Plus, Minus, ShoppingCart } from 'lucide-react';
import { useQuotationStore } from '@/stores/quotation-store';
import { PRODUCTS } from '@/constants/membership';
import { formatPrice } from '@/constants/membership';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export const ProductCatalog: React.FC = () => {
  const { 
    selectedProducts, 
    selectedMembership, 
    selectedContractPlan, 
    toggleProduct,
    getPricing 
  } = useQuotationStore();

  const pricing = getPricing();

  const isProductSelected = (productId: string) => {
    return selectedProducts.some(p => p.id === productId);
  };

  const getProductPrice = (basePrice: number) => {
    if (!selectedMembership || !selectedContractPlan) return basePrice;
    
    const membershipDiscount = basePrice * (selectedMembership.discount / 100);
    const contractDiscount = basePrice * (selectedContractPlan.discount / 100);
    const totalDiscount = membershipDiscount + contractDiscount;
    
    return basePrice - totalDiscount;
  };

  const getDiscountPercentage = () => {
    if (!selectedMembership || !selectedContractPlan) return 0;
    return selectedMembership.discount + selectedContractPlan.discount;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-2xl font-bold text-slate-800 mb-2">
          Selecciona tus Productos
        </h3>
        <p className="text-slate-600">
          Elige los sistemas que necesitas para tu empresa
        </p>
      </div>

      {/* Resumen de descuentos */}
      {(selectedMembership || selectedContractPlan) && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-blue-50 to-green-50 rounded-xl p-4 border border-blue-200"
        >
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-slate-800 mb-1">
                Descuentos Aplicados
              </h4>
              <div className="flex items-center space-x-4 text-sm">
                {selectedMembership && selectedMembership.discount > 0 && (
                  <span className="text-blue-600">
                    Membresía {selectedMembership.name}: {selectedMembership.discount}%
                  </span>
                )}
                {selectedContractPlan && selectedContractPlan.discount > 0 && (
                  <span className="text-green-600">
                    Contrato {selectedContractPlan.name}: {selectedContractPlan.discount}%
                  </span>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-slate-800">
                {getDiscountPercentage()}%
              </div>
              <div className="text-sm text-slate-600">Descuento Total</div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Grid de productos */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {PRODUCTS.map((product, index) => {
          const isSelected = isProductSelected(product.id);
          const discountedPrice = getProductPrice(product.basePrice);
          const hasDiscount = discountedPrice < product.basePrice;

          return (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card 
                className={`cursor-pointer transition-all duration-300 hover:shadow-lg ${
                  isSelected 
                    ? 'ring-2 ring-blue-500 bg-blue-50/50' 
                    : 'hover:border-blue-300'
                }`}
                onClick={() => toggleProduct(product)}
              >
                <CardContent className="p-6">
                  <div className="space-y-4">
                    {/* Header del producto */}
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="text-lg font-bold text-slate-800 mb-1">
                          {product.name}
                        </h4>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {product.description}
                        </p>
                      </div>
                      {isSelected && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center"
                        >
                          <Check className="w-4 h-4 text-white" />
                        </motion.div>
                      )}
                    </div>

                    {/* Precio */}
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        {hasDiscount ? (
                          <>
                            <span className="text-2xl font-bold text-green-600">
                              {formatPrice(discountedPrice)}
                            </span>
                            <span className="text-lg text-slate-400 line-through">
                              {formatPrice(product.basePrice)}
                            </span>
                          </>
                        ) : (
                          <span className="text-2xl font-bold text-slate-800">
                            {formatPrice(product.basePrice)}
                          </span>
                        )}
                        <span className="text-slate-600 text-sm ml-2">COP/mes</span>
                      </div>
                      {hasDiscount && (
                        <Badge className="bg-green-100 text-green-800 border-green-200">
                          Ahorras {formatPrice(product.basePrice - discountedPrice)}
                        </Badge>
                      )}
                    </div>

                    {/* Características */}
                    <div className="space-y-2">
                      <h5 className="text-sm font-semibold text-slate-700">
                        Características principales:
                      </h5>
                      <ul className="space-y-1">
                        {product.features.slice(0, 3).map((feature, featureIndex) => (
                          <li key={featureIndex} className="flex items-center space-x-2 text-sm text-slate-600">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            <span>{feature}</span>
                          </li>
                        ))}
                        {product.features.length > 3 && (
                          <li className="text-xs text-slate-500">
                            +{product.features.length - 3} características más
                          </li>
                        )}
                      </ul>
                    </div>

                    {/* Botón de acción */}
                    <Button
                      variant={isSelected ? "default" : "outline"}
                      className={`w-full ${
                        isSelected 
                          ? 'bg-blue-600 hover:bg-blue-700' 
                          : 'border-slate-300 hover:border-blue-300'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleProduct(product);
                      }}
                    >
                      {isSelected ? (
                        <>
                          <Minus className="w-4 h-4 mr-2" />
                          Quitar
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4 mr-2" />
                          Agregar
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Resumen de selección */}
      {selectedProducts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-50 rounded-xl p-6 border border-slate-200"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <ShoppingCart className="w-6 h-6 text-slate-600" />
              <div>
                <h4 className="font-semibold text-slate-800">
                  {selectedProducts.length} producto{selectedProducts.length !== 1 ? 's' : ''} seleccionado{selectedProducts.length !== 1 ? 's' : ''}
                </h4>
                <p className="text-sm text-slate-600">
                  Subtotal: {formatPrice(pricing.subtotal)}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-slate-800">
                {formatPrice(pricing.finalTotal)}
              </div>
              <div className="text-sm text-green-600">
                Ahorras {formatPrice(pricing.totalDiscount)}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Información adicional */}
      <div className="bg-blue-50 rounded-xl p-4">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <span className="text-blue-600 text-sm">ℹ️</span>
          </div>
          <div>
            <h5 className="font-semibold text-blue-900 mb-1">
              ¿Necesitas ayuda para elegir?
            </h5>
            <p className="text-blue-800 text-sm">
              Nuestros especialistas pueden ayudarte a seleccionar los productos 
              más adecuados para tu tipo de negocio. Contacta con nuestro equipo de ventas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
