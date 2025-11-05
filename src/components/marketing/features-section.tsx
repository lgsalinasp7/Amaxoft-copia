// =============================================================================
// FEATURES SECTION COMPONENT
// =============================================================================
// Sección que muestra las características principales del sistema.
// Incluye iconos, títulos, descripciones y enlaces opcionales.

'use client'

import { motion } from 'framer-motion'
import { Feature } from '@/types'
import { LANDING_FEATURES, ANIMATION_CONFIG } from '@/constants'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface FeaturesSectionProps {
  className?: string
  features?: Feature[]
  showCTA?: boolean
}

interface FeatureCardProps {
  feature: Feature
  index: number
}

// Componente individual para cada característica
function FeatureCard({ feature, index }: FeatureCardProps) {
  const Icon = feature.icon
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ 
        duration: ANIMATION_CONFIG.durations.normal, 
        delay: index * 0.1 
      }}
    >
      <Card className="p-6 h-full hover:shadow-lg transition-shadow duration-300 group">
        {/* Icono */}
        <div className="mb-4">
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
            <Icon className="h-6 w-6 text-blue-600" />
          </div>
        </div>
        
        {/* Contenido */}
        <div className="space-y-3">
          <h3 className="text-xl font-semibold text-gray-900">
            {feature.title}
          </h3>
          
          <p className="text-gray-600 leading-relaxed">
            {feature.description}
          </p>
          
          {/* Enlace opcional */}
          {feature.href && (
            <Button 
              variant="ghost" 
              size="sm"
              className="p-0 h-auto text-blue-600 hover:text-blue-700"
            >
              Saber más →
            </Button>
          )}
        </div>
      </Card>
    </motion.div>
  )
}

export function FeaturesSection({ 
  className, 
  features = LANDING_FEATURES,
  showCTA = true 
}: FeaturesSectionProps) {
  return (
    <section className={`py-20 ${className}`}>
      <div className="container mx-auto px-4">
        
        {/* Header */}
        <motion.div
          initial={ANIMATION_CONFIG.variants.fadeIn.initial}
          whileInView={ANIMATION_CONFIG.variants.fadeIn.animate}
          viewport={{ once: true }}
          transition={{ duration: ANIMATION_CONFIG.durations.normal }}
          className="text-center mb-16"
        >
          <div className="space-y-4">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900">
              Todo lo que necesitas para{' '}
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                triunfar online
              </span>
            </h2>
            
            <p className="max-w-3xl mx-auto text-lg text-gray-600">
              Descubre las funcionalidades que harán crecer tu negocio. 
              Desde e-commerce hasta analytics avanzado, todo integrado en una plataforma.
            </p>
          </div>
        </motion.div>

        {/* Features grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {features.map((feature, index) => (
            <FeatureCard 
              key={feature.id} 
              feature={feature} 
              index={index} 
            />
          ))}
        </div>

        {/* CTA Section */}
        {showCTA && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: ANIMATION_CONFIG.durations.normal, delay: 0.3 }}
            className="text-center"
          >
            <Card className="p-8 bg-gradient-to-r from-blue-50 to-purple-50 border-none">
              <div className="space-y-4">
                <h3 className="text-2xl font-bold text-gray-900">
                  ¿Listo para comenzar?
                </h3>
                
                <p className="text-gray-600 max-w-2xl mx-auto">
                  Únete a miles de empresas que ya están transformando 
                  su presencia digital con Amaxoft.
                </p>
                
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
                  <Button 
                    size="lg" 
                    className="px-8 py-3 bg-blue-600 hover:bg-blue-700"
                  >
                    Empezar Gratis
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    size="lg"
                    className="px-8 py-3"
                  >
                    Solicitar Demo
                  </Button>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </div>
    </section>
  )
}

// Variante alternativa con diseño horizontal
export function FeaturesHorizontal({ features = LANDING_FEATURES }: { features?: Feature[] }) {
  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="space-y-16">
          {features.slice(0, 3).map((feature, index) => {
            const Icon = feature.icon
            const isEven = index % 2 === 0
            
            return (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                className={`flex flex-col lg:flex-row items-center gap-12 ${
                  isEven ? 'lg:flex-row' : 'lg:flex-row-reverse'
                }`}
              >
                {/* Content */}
                <div className="flex-1 space-y-6">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-xl">
                    <Icon className="h-8 w-8 text-blue-600" />
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="text-3xl font-bold text-gray-900">
                      {feature.title}
                    </h3>
                    
                    <p className="text-lg text-gray-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                  
                  {feature.href && (
                    <Button variant="outline" className="mt-4">
                      Explorar Característica →
                    </Button>
                  )}
                </div>
                
                {/* Visual placeholder */}
                <div className="flex-1">
                  <div className="aspect-video bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center">
                    <div className="text-gray-400 text-center">
                      <Icon className="h-16 w-16 mx-auto mb-4 opacity-50" />
                      <p className="text-sm">Vista previa de {feature.title}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}