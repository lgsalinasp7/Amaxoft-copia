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
    borderBottomColor: '#166099',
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
    color: '#166099',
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
    color: '#166099',
    marginBottom: 15,
    backgroundColor: '#f0f8ff',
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
    backgroundColor: '#e6f3ff',
    padding: 15,
    borderRadius: 5,
    marginVertical: 10,
  },
  highlightText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#166099',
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

export const POSHostalPDF: React.FC = () => {
  return (
    <Document>
      {/* Página 1 - Portada */}
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          {/* eslint-disable-next-line jsx-a11y/alt-text */}
          <Image src="/amasoftLogoRec.svg" style={styles.logo} />
          <View style={styles.headerText}>
            <Text style={styles.title}>POS Hostal-Hotel</Text>
            <Text style={styles.subtitle}>Sistema Especializado para Hoteles y Hostales</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.text}>
            Gestione su hotel o hostal de manera integral con nuestro sistema POS especializado. 
            Desde la gestión de habitaciones hasta los servicios adicionales, optimice cada 
            aspecto de su operación hotelera para maximizar la satisfacción del huésped.
          </Text>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            ¿Por qué elegir POS Hostal? Optimice la ocupación, mejore la experiencia 
            del huésped y aumente sus ingresos con nuestra solución integral.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Características Principales</Text>
          <View style={styles.featureList}>
            <Text style={styles.featureItem}>• Gestión completa de habitaciones</Text>
            <Text style={styles.featureItem}>• Sistema de reservas online</Text>
            <Text style={styles.featureItem}>• Check-in/Check-out automatizado</Text>
            <Text style={styles.featureItem}>• Gestión de servicios adicionales</Text>
            <Text style={styles.featureItem}>• Reportes de ocupación detallados</Text>
            <Text style={styles.featureItem}>• Control de tarifas dinámicas</Text>
            <Text style={styles.featureItem}>• Gestión de huéspedes</Text>
            <Text style={styles.featureItem}>• Integración con sistemas de pago</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>

      {/* Página 2 - Gestión de Habitaciones */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gestión de Habitaciones</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Control de Habitaciones</Text>
          <Text style={styles.text}>
            Gestión visual de habitaciones con estados en tiempo real: disponible, ocupada, 
            mantenimiento, limpieza, fuera de servicio. Asignación automática de habitaciones, 
            control de tipos y categorías.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Tipos y Categorías</Text>
          <Text style={styles.text}>
            Configuración flexible de tipos de habitación: individual, doble, suite, familiar. 
            Categorización por ubicación, vista, comodidades y precios. 
            Gestión de capacidad y ocupación máxima.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Control de Limpieza</Text>
          <Text style={styles.text}>
            Gestión de limpieza con asignación de personal, control de tiempos, 
            verificación de calidad y notificaciones automáticas. 
            Integración con sistemas de mantenimiento.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Mantenimiento Preventivo</Text>
          <Text style={styles.text}>
            Programación automática de mantenimiento, control de inventario de habitaciones, 
            seguimiento de reparaciones y gestión de proveedores. 
            Alertas automáticas para mantenimientos pendientes.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>

      {/* Página 3 - Reservas y Check-in/Check-out */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reservas y Check-in/Check-out</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Sistema de Reservas</Text>
          <Text style={styles.text}>
            Reservas online integradas con disponibilidad en tiempo real, confirmaciones automáticas, 
            modificaciones y cancelaciones. Integración con portales de reservas externos 
            y sistemas de pago online.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Check-in Automatizado</Text>
          <Text style={styles.text}>
            Proceso de check-in digital con verificación de identidad, asignación automática 
            de habitaciones, entrega de llaves digitales y registro de huéspedes. 
            Reducción de tiempos de espera.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Check-out Express</Text>
          <Text style={styles.text}>
            Check-out automatizado con cálculo de facturas, verificación de servicios adicionales, 
            procesamiento de pagos y entrega de comprobantes. 
            Notificaciones automáticas de salida.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Gestión de Huéspedes</Text>
          <Text style={styles.text}>
            Base de datos completa de huéspedes con historial de estadías, preferencias, 
            servicios utilizados y datos de contacto. Programas de fidelización 
            y marketing dirigido.
          </Text>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            Beneficio: Reducción del 60% en tiempos de check-in/check-out y aumento del 25% 
            en la satisfacción del huésped.
          </Text>
        </View>

        <View style={styles.footer}>
          <Text>AMAXOFT IT SOLUTIONS - Soluciones Tecnológicas Empresariales</Text>
          <Text>www.amaxoft.com | info@amaxoft.com | +57 (1) 234-5678</Text>
        </View>
        <Text style={styles.pageNumber} render={({ pageNumber }) => `${pageNumber}`} />
      </Page>

      {/* Página 4 - Servicios y Reportes */}
      <Page size="A4" style={styles.page}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Servicios y Reportes</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Servicios Adicionales</Text>
          <Text style={styles.text}>
            Gestión de servicios adicionales: restaurante, spa, gimnasio, transporte, 
            tours y actividades. Reservas integradas, facturación automática y 
            control de disponibilidad.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Control de Tarifas</Text>
          <Text style={styles.text}>
            Gestión dinámica de tarifas por temporada, eventos especiales, descuentos 
            por estancia prolongada y promociones. Cálculo automático de precios 
            según demanda y ocupación.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Reportes de Ocupación</Text>
          <Text style={styles.text}>
            Análisis detallado de ocupación por período, tipo de habitación, temporada 
            y canal de reserva. Proyecciones de ocupación, análisis de tendencias 
            y optimización de precios.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Dashboard Ejecutivo</Text>
          <Text style={styles.text}>
            Panel de control con KPIs en tiempo real: ocupación actual, ingresos del día, 
            huéspedes check-in/check-out, servicios más utilizados y satisfacción del cliente. 
            Alertas automáticas y reportes programados.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Integración AMAXOFT</Text>
          <Text style={styles.text}>
            Integración completa con todos los módulos AMAXOFT para una gestión integral 
            de su hotel. Sincronización automática de datos, contabilización de ingresos 
            y reportes consolidados.
          </Text>
        </View>

        <View style={styles.highlight}>
          <Text style={styles.highlightText}>
            ROI: Nuestros clientes reportan un aumento del 30% en la ocupación 
            y reducción del 40% en costos operativos.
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
