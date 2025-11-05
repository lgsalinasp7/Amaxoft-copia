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

export const POSBarRestaurantePDF: React.FC = () => {
  return (
    <Document>
      {/* Página 1 - Portada */}
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src="/amasoftLogoRec.svg" style={styles.logo} />
          <View style={styles.headerText}>
            <Text style={styles.title}>POS Bar-Restaurante</Text>
            <Text style={styles.subtitle}>Sistema Especializado para Bares y Restaurantes</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.text}>
            Revolucione la operación de su bar o restaurante con nuestro sistema POS especializado. 
            Diseñado específicamente para la industria gastronómica, optimiza el flujo de trabajo 
            desde la toma de pedidos hasta la facturación final.
          </Text>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            ¿Por qué elegir POS Bar-Restaurante? Optimice su cocina, mejore la experiencia 
            del cliente y aumente sus ingresos con nuestra solución integral.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Características Principales</Text>
          <View style={styles.featureList}>
            <Text style={styles.featureItem}>• Gestión de mesas y comandas</Text>
            <Text style={styles.featureItem}>• Control de inventario en tiempo real</Text>
            <Text style={styles.featureItem}>• Reportes de ventas detallados</Text>
            <Text style={styles.featureItem}>• Integración con cocina</Text>
            <Text style={styles.featureItem}>• Módulo de delivery integrado</Text>
            <Text style={styles.featureItem}>• Gestión de personal y turnos</Text>
            <Text style={styles.featureItem}>• Control de costos y márgenes</Text>
            <Text style={styles.featureItem}>• Integración con sistemas de pago</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>

      {/* Página 2 - Gestión de Mesas y Comandas */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gestión de Mesas y Comandas</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Control de Mesas</Text>
          <Text style={styles.text}>
            Gestión visual de mesas con estados en tiempo real: libre, ocupada, reservada, 
            limpieza. Asignación automática de meseros, control de turnos y 
            seguimiento de ocupación por horarios.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Sistema de Comandas</Text>
          <Text style={styles.text}>
            Comandas digitales que se envían automáticamente a la cocina. Categorización 
            por tipo de plato, tiempos de preparación estimados, modificaciones especiales 
            y seguimiento del estado de cada pedido.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Gestión de Menús</Text>
          <Text style={styles.text}>
            Menús dinámicos con precios actualizables, disponibilidad en tiempo real, 
            ingredientes y alérgenos. Categorización por tipo de comida, horarios de servicio 
            y promociones especiales.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Control de Inventario</Text>
          <Text style={styles.text}>
            Descuento automático de ingredientes al procesar pedidos, alertas de stock bajo, 
            control de fechas de vencimiento y gestión de proveedores. 
            Integración con sistemas de compras.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>

      {/* Página 3 - Integración con Cocina y Delivery */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Integración con Cocina y Delivery</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Comunicación Cocina-Sala</Text>
          <Text style={styles.text}>
            Pantallas de cocina que muestran órdenes en tiempo real, tiempos de preparación, 
            modificaciones especiales y estado de cada plato. Notificaciones automáticas 
            cuando los platos están listos para servir.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Módulo de Delivery</Text>
          <Text style={styles.text}>
            Gestión completa de pedidos a domicilio con seguimiento de entregas, 
            cálculo automático de costos de envío, gestión de repartidores y 
            integración con plataformas de delivery externas.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Control de Tiempos</Text>
          <Text style={styles.text}>
            Seguimiento de tiempos de preparación, tiempos de espera de clientes, 
            eficiencia de meseros y productividad de cocina. Reportes de rendimiento 
            y análisis de cuellos de botella.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Gestión de Personal</Text>
          <Text style={styles.text}>
            Control de turnos, asignación de meseros a mesas, seguimiento de comisiones, 
            reportes de productividad y gestión de horarios. Integración con sistemas 
            de nómina y recursos humanos.
          </Text>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            Beneficio: Reducción del 30% en tiempos de espera y aumento del 20% 
            en la satisfacción del cliente.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>

      {/* Página 4 - Reportes y Análisis */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reportes y Análisis</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Reportes de Ventas</Text>
          <Text style={styles.text}>
            Análisis detallado de ventas por período, mesero, mesa, producto y hora. 
            Identificación de productos más vendidos, horarios pico y tendencias estacionales. 
            Exportación a Excel y PDF para análisis avanzado.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Control de Costos</Text>
          <Text style={styles.text}>
            Análisis de costos por plato, márgenes de ganancia, desperdicios y 
            eficiencia de ingredientes. Cálculo automático de costos basado en 
            recetas y precios de proveedores.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Análisis de Clientes</Text>
          <Text style={styles.text}>
            Seguimiento de clientes frecuentes, preferencias de menú, historial de pedidos 
            y análisis de comportamiento. Campañas de marketing dirigidas y 
            programas de fidelización.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Dashboard Ejecutivo</Text>
          <Text style={styles.text}>
            Panel de control con KPIs en tiempo real: ventas del día, ocupación de mesas, 
            eficiencia de personal y satisfacción del cliente. Alertas automáticas 
            y reportes programados.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Integración AMAXOFT</Text>
          <Text style={styles.text}>
            Integración nativa con todos los módulos AMAXOFT para una gestión integral 
            de su negocio gastronómico. Sincronización automática de datos y 
            reportes consolidados.
          </Text>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            ROI: Nuestros clientes reportan un aumento del 35% en las ventas 
            y reducción del 25% en costos operativos.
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
