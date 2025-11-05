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

export const POSAlmacenPDF: React.FC = () => {
  return (
    <Document>
      {/* Página 1 - Portada */}
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src="/amasoftLogoRec.svg" style={styles.logo} />
          <View style={styles.headerText}>
            <Text style={styles.title}>POS Almacén-Tiendas</Text>
            <Text style={styles.subtitle}>Sistema de Punto de Venta para Almacenes y Tiendas</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.text}>
            Optimice las ventas de su almacén o tienda con nuestro sistema POS especializado. 
            Diseñado para maximizar la eficiencia operativa, controlar inventarios en tiempo real 
            y brindar una experiencia excepcional a sus clientes.
          </Text>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            ¿Por qué elegir POS Almacén? Aumente sus ventas, controle su inventario y 
            mejore la experiencia del cliente con nuestra solución integral.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Características Principales</Text>
          <View style={styles.featureList}>
            <Text style={styles.featureItem}>• Control de stock en tiempo real</Text>
            <Text style={styles.featureItem}>• Sistema de códigos de barras</Text>
            <Text style={styles.featureItem}>• Promociones y descuentos automáticos</Text>
            <Text style={styles.featureItem}>• Programa de clientes frecuentes</Text>
            <Text style={styles.featureItem}>• Reportes de ventas detallados</Text>
            <Text style={styles.featureItem}>• Gestión de proveedores</Text>
            <Text style={styles.featureItem}>• Control de precios dinámico</Text>
            <Text style={styles.featureItem}>• Integración con sistemas de inventario</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>

      {/* Página 2 - Funcionalidades de Venta */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Funcionalidades de Venta</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Punto de Venta Intuitivo</Text>
          <Text style={styles.text}>
            Interfaz diseñada para la rapidez y facilidad de uso. Búsqueda rápida de productos, 
            cálculo automático de impuestos, múltiples formas de pago y generación instantánea 
            de facturas. Optimizado para operaciones de alta velocidad.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Control de Inventario Avanzado</Text>
          <Text style={styles.text}>
            Gestión completa del inventario con alertas de stock bajo, control de lotes, 
            fechas de vencimiento, traslados entre bodegas y reportes de rotación. 
            Sincronización automática con las ventas en tiempo real.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Sistema de Códigos de Barras</Text>
          <Text style={styles.text}>
            Lectura rápida y precisa de códigos de barras con lectores compatibles. 
            Búsqueda por código, nombre o categoría. Generación automática de códigos 
            para productos sin código de barras.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Promociones y Descuentos</Text>
          <Text style={styles.text}>
            Sistema flexible de promociones: descuentos por cantidad, porcentaje, 
            productos combinados, clientes frecuentes y fechas especiales. 
            Aplicación automática según reglas predefinidas.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>

      {/* Página 3 - Gestión de Clientes y Reportes */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gestión de Clientes y Reportes</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Programa de Clientes Frecuentes</Text>
          <Text style={styles.text}>
            Sistema de fidelización con puntos, descuentos automáticos y seguimiento 
            de compras. Historial completo de compras, preferencias y datos de contacto. 
            Campañas de marketing dirigidas y personalizadas.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Reportes de Ventas</Text>
          <Text style={styles.text}>
            Reportes detallados de ventas por período, vendedor, producto y cliente. 
            Análisis de tendencias, productos más vendidos, horarios pico y 
            rendimiento por categorías. Exportación a Excel y PDF.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Gestión de Proveedores</Text>
          <Text style={styles.text}>
            Control completo de proveedores con historial de compras, términos de pago, 
            contactos y evaluación de rendimiento. Órdenes de compra automáticas 
            basadas en stock mínimo.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Control de Precios</Text>
          <Text style={styles.text}>
            Gestión dinámica de precios con márgenes configurables, precios por cliente, 
            descuentos por volumen y actualizaciones masivas. Control de costos 
            y análisis de rentabilidad por producto.
          </Text>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            Beneficio: Reducción del 40% en tiempo de procesamiento de ventas y 
            aumento del 25% en la satisfacción del cliente.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>

      {/* Página 4 - Integración y Soporte */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Integración y Soporte</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Integración con Sistemas AMAXOFT</Text>
          <Text style={styles.text}>
            Integración nativa con todos los módulos AMAXOFT:
          </Text>
          <View style={styles.featureList}>
            <Text style={styles.featureItem}>• Amaxoft Contable Web - Contabilización automática</Text>
            <Text style={styles.featureItem}>• ADM Gestión Empresarial - Sincronización de datos</Text>
            <Text style={styles.featureItem}>• POS Bar-Restaurante - Gestión unificada</Text>
            <Text style={styles.featureItem}>• POS Hostal - Control integral</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hardware Compatible</Text>
          <Text style={styles.text}>
            Compatible con una amplia gama de hardware:
          </Text>
          <View style={styles.featureList}>
            <Text style={styles.featureItem}>• Lectores de códigos de barras USB y Bluetooth</Text>
            <Text style={styles.featureItem}>• Impresoras térmicas de recibos</Text>
            <Text style={styles.featureItem}>• Cajas registradoras y terminales POS</Text>
            <Text style={styles.featureItem}>• Balanzas electrónicas</Text>
            <Text style={styles.featureItem}>• Terminales de pago con tarjeta</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Soporte Técnico</Text>
          <Text style={styles.text}>
            Soporte técnico especializado con respuesta rápida y soluciones efectivas. 
            Capacitación del personal incluida con seguimiento continuo. 
            Actualizaciones automáticas y mejoras constantes.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Implementación Rápida</Text>
          <Text style={styles.text}>
            Implementación en 1-2 semanas con migración de datos existentes. 
            Configuración personalizada según las necesidades específicas de su negocio. 
            Capacitación intensiva del personal operativo.
          </Text>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            Garantía: 12 meses de garantía total en software y soporte técnico incluido.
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
