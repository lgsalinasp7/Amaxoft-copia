import React from 'react';
import { Document, Page, Text, View, Image, StyleSheet } from '@react-pdf/renderer';

// Estilos para el PDF
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#ffffff',
    padding: 30,
    fontFamily: 'Helvetica',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
    paddingBottom: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#dc2626',
  },
  logo: {
    width: 80,
    height: 30,
    marginRight: 20,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#dc2626',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666666',
  },
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#dc2626',
    marginBottom: 15,
    backgroundColor: '#fef2f2',
    padding: 10,
    borderRadius: 5,
  },
  text: {
    fontSize: 12,
    lineHeight: 1.6,
    color: '#333333',
    marginBottom: 10,
  },
  featureList: {
    marginLeft: 20,
  },
  featureItem: {
    fontSize: 12,
    lineHeight: 1.5,
    color: '#333333',
    marginBottom: 8,
  },
  highlight: {
    backgroundColor: '#fef2f2',
    padding: 15,
    borderRadius: 5,
    marginVertical: 10,
  },
  highlightText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#dc2626',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    right: 30,
    textAlign: 'center',
    fontSize: 10,
    color: '#666666',
    borderTopWidth: 1,
    borderTopColor: '#cccccc',
    paddingTop: 10,
  },
  pageNumber: {
    position: 'absolute',
    bottom: 20,
    right: 30,
    fontSize: 10,
    color: '#666666',
  },
});

export const POSComanderoPDF: React.FC = () => {
  return (
    <Document>
      {/* Página 1 - Portada */}
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src="/amasoftLogoRec.svg" style={styles.logo} />
          <View style={styles.headerText}>
            <Text style={styles.title}>POS Comandero</Text>
            <Text style={styles.subtitle}>Sistema de Comandas Digitales para Restaurantes</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.text}>
            Revolucione la comunicación entre cocina y sala con nuestro sistema de comandas digitales. 
            Elimine los errores de pedidos, reduzca los tiempos de espera y mejore la experiencia 
            tanto de sus clientes como de su personal.
          </Text>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            ¿Por qué elegir POS Comandero? Elimine errores, reduzca tiempos y mejore 
            la comunicación en su restaurante con tecnología de vanguardia.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Características Principales</Text>
          <View style={styles.featureList}>
            <Text style={styles.featureItem}>• Comandas digitales en tiempo real</Text>
            <Text style={styles.featureItem}>• Comunicación directa cocina-sala</Text>
            <Text style={styles.featureItem}>• Control de tiempos de preparación</Text>
            <Text style={styles.featureItem}>• Estados de pedidos en vivo</Text>
            <Text style={styles.featureItem}>• Reportes de productividad</Text>
            <Text style={styles.featureItem}>• Gestión de menús dinámicos</Text>
            <Text style={styles.featureItem}>• Control de ingredientes</Text>
            <Text style={styles.featureItem}>• Integración con sistemas de pago</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>

      {/* Página 2 - Sistema de Comandas */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sistema de Comandas Digitales</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Toma de Pedidos Intuitiva</Text>
          <Text style={styles.text}>
            Interfaz táctil diseñada para la rapidez y precisión. Categorización clara de platos, 
            modificaciones especiales, notas para la cocina y confirmación automática. 
            Reducción del 90% en errores de pedidos.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Comunicación Cocina-Sala</Text>
          <Text style={styles.text}>
            Las comandas se envían instantáneamente a la cocina a través de pantallas digitales. 
            Notificaciones automáticas, priorización de pedidos y seguimiento en tiempo real 
            del estado de cada plato.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Control de Tiempos</Text>
          <Text style={styles.text}>
            Seguimiento automático de tiempos de preparación, alertas cuando los platos 
            están listos y control de tiempos de espera. Análisis de eficiencia y 
            identificación de cuellos de botella.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Estados de Pedidos</Text>
          <Text style={styles.text}>
            Estados visuales claros: recibido, en preparación, listo para servir, servido. 
            Notificaciones automáticas a meseros cuando los platos están listos. 
            Historial completo de cada pedido.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>

      {/* Página 3 - Gestión de Menús y Productividad */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gestión de Menús y Productividad</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Menús Dinámicos</Text>
          <Text style={styles.text}>
            Actualización en tiempo real de menús, precios y disponibilidad. Categorización 
            por tipo de comida, horarios de servicio y promociones especiales. 
            Control de ingredientes y alérgenos.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Control de Ingredientes</Text>
          <Text style={styles.text}>
            Descuento automático de ingredientes al procesar pedidos, alertas de stock bajo 
            y control de fechas de vencimiento. Integración con sistemas de inventario 
            y compras.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Reportes de Productividad</Text>
          <Text style={styles.text}>
            Análisis detallado de productividad por mesero, cocinero y turno. Tiempos promedio 
            de preparación, platos más pedidos y eficiencia operativa. 
            Identificación de oportunidades de mejora.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Gestión de Personal</Text>
          <Text style={styles.text}>
            Control de turnos, asignación de responsabilidades y seguimiento de rendimiento. 
            Comisiones automáticas, reportes de asistencia y gestión de horarios. 
            Integración con sistemas de nómina.
          </Text>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            Beneficio: Reducción del 50% en errores de pedidos y aumento del 30% 
            en la eficiencia operativa.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>

      {/* Página 4 - Integración y Beneficios */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Integración y Beneficios</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Integración con Sistemas de Pago</Text>
          <Text style={styles.text}>
            Integración nativa con terminales de pago, procesadores de tarjetas y 
            sistemas de facturación. Cálculo automático de propinas, división de cuentas 
            y múltiples formas de pago.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Integración AMAXOFT</Text>
          <Text style={styles.text}>
            Integración completa con todos los módulos AMAXOFT:
          </Text>
          <View style={styles.featureList}>
            <Text style={styles.featureItem}>• POS Bar-Restaurante - Gestión unificada</Text>
            <Text style={styles.featureItem}>• Amaxoft Contable Web - Contabilización automática</Text>
            <Text style={styles.featureItem}>• ADM Gestión Empresarial - Sincronización de datos</Text>
            <Text style={styles.featureItem}>• POS Hostal - Control integral</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Beneficios Operativos</Text>
          <Text style={styles.text}>
            • Eliminación de errores en pedidos y comunicación
          </Text>
          <Text style={styles.text}>
            • Reducción significativa en tiempos de espera
          </Text>
          <Text style={styles.text}>
            • Mejora en la experiencia del cliente
          </Text>
          <Text style={styles.text}>
            • Aumento en la productividad del personal
          </Text>
          <Text style={styles.text}>
            • Control preciso de inventarios y costos
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Implementación Rápida</Text>
          <Text style={styles.text}>
            Implementación en 1-2 semanas con capacitación intensiva del personal. 
            Configuración personalizada según las necesidades específicas de su restaurante. 
            Soporte técnico especializado incluido.
          </Text>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            ROI: Nuestros clientes reportan un aumento del 40% en la satisfacción del cliente 
            y reducción del 35% en costos operativos.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>
    </Document>
  );
};
